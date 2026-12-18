import { useCallback } from 'react';
import { useNavigate } from '@/components/editor/lib/router';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import { bannerStorage } from '../utils/bannerStorage';
import { templateStorage } from '../utils/templateStorage';
import { elementsFromTemplate } from '../utils/elementFactory';
import { hasGuestDesignConflict, isPremiumTemplate } from '../utils/guestDesign';
import { bannerKeys, invalidateBannerCollectionQueries } from './useBanners';
import { DEFAULT_TEMPLATES } from '../templates/defaultTemplates';
import type { Template, TemplateRecord } from '../types/template';

function buildEditorTemplate(template: TemplateRecord): Template {
  const fallbackTemplate = DEFAULT_TEMPLATES[0];
  return {
    id: template.id,
    name: template.name,
    width: template.width ?? fallbackTemplate.width,
    height: template.height ?? fallbackTemplate.height,
    backgroundColor: template.canvasColor,
    thumbnail: template.thumbnailUrl,
    planType: template.planType,
  };
}

interface UseOpenTemplateOptions {
  directSuffix?: string;
  onLoadError?: () => void;
  // Shown when a logged-in free user (or a user without a profile) opens a premium template.
  onUpgradeRequired: () => void;
  // Called when a logged-out visitor opens a premium template, to send them to
  // login instead of the upgrade modal. Falls back to onUpgradeRequired when omitted.
  onLoginRequired?: () => void;
  // Shown when a guest already has a different in-progress guest design.
  onGuestConflict: (template: TemplateRecord) => void;
  // Toggles the per-card "creating..." spinner (no-op when not needed).
  onCreatingChange?: (templateId: string | null) => void;
}

// Shared template-open flow used by both TemplateGallery cards and the
// /banner?template=<id> direct-open receiver. Mirrors the original
// handleTemplateClick: getById resolution + premium guard + login/guest branch.
export function useOpenTemplate(options: UseOpenTemplateOptions) {
  const { onUpgradeRequired, onLoginRequired, onGuestConflict, onCreatingChange, directSuffix, onLoadError } = options;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t } = useTranslation(['banner']);
  const { user, profileLoading, hasPremiumAccess } = useAuth();

  return useCallback(
    async (template: TemplateRecord) => {
      const resolvedTemplate = template.elements
        ? template
        : await templateStorage.getById(template.id);
      if (!resolvedTemplate?.elements) {
        if (onLoadError) onLoadError();
        else alert(t('banner:templateLoadFailed'));
        return;
      }

      // Premium guard:
      // - Logged-out visitor -> send to login (so premium members can sign in and
      //   continue), falling back to the upgrade modal when no login handler is given.
      // - Logged-in user without a premium subscription -> upgrade modal.
      if (isPremiumTemplate(resolvedTemplate)) {
        if (!user) {
          (onLoginRequired ?? onUpgradeRequired)();
          return;
        }
        // The profile row is fetched separately from the session, and until it
        // lands a premium member reads as 'free' (see contexts/AuthContext.tsx).
        // Deciding now would show the upgrade modal to a paying member, so wait
        // for the next click instead.
        if (profileLoading) {
          return;
        }
        // Feature access, not billing state: admins pass too
        // (see src/lib/access/entitlement.ts).
        if (!hasPremiumAccess) {
          onUpgradeRequired();
          return;
        }
      }

      // Fire-and-forget: increment open count
      templateStorage.incrementOpenCount(resolvedTemplate.id);

      const editorTemplate = buildEditorTemplate(resolvedTemplate);
      const templateElements = elementsFromTemplate(resolvedTemplate.elements);

      if (!user) {
        if (hasGuestDesignConflict(resolvedTemplate.id)) {
          onGuestConflict(resolvedTemplate);
          return;
        }

        navigate('/edit' + (directSuffix ?? ''), {
          replace: directSuffix !== undefined,
          state: {
            template: editorTemplate,
            elements: templateElements,
            canvasColor: resolvedTemplate.canvasColor,
            name: resolvedTemplate.name,
            templateId: resolvedTemplate.id,
          },
        });
        return;
      }

      onCreatingChange?.(resolvedTemplate.id);
      try {
        const created = await bannerStorage.createFromTemplate(resolvedTemplate, editorTemplate);
        if (created) {
          // The insert already returned the full document. Let useBanner read
          // that response instead of fetching the same row again after navigation.
          queryClient.setQueryData(bannerKeys.detail(created.id), created);
          const path = `/edit/${created.id}`;
          if (directSuffix === undefined) navigate(path);
          else navigate(path + directSuffix, { replace: true });
          // Refresh other views without delaying the editor behind active lists.
          void invalidateBannerCollectionQueries(queryClient).catch(error => {
            console.warn('[useOpenTemplate] List refresh failed:', error);
          });
        } else onLoadError?.();
      } finally {
        onCreatingChange?.(null);
      }
    },
    [navigate, queryClient, t, user, profileLoading, hasPremiumAccess, onUpgradeRequired, onLoginRequired, onGuestConflict, onCreatingChange, directSuffix, onLoadError],
  );
}
