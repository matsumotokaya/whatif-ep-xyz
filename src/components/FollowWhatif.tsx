"use client";

import { sharedSocialLinks } from "@/components/header/shared";
import { SocialIcon } from "@/components/SocialIcons";
import { useLanguage, type Language } from "@/context/LanguageContext";

const COPY: Record<Language, { title: string; body: string }> = {
  en: { title: "Follow WHATIF", body: "New works go up on Instagram first; music videos on YouTube." },
  ja: { title: "WHATIF をフォロー", body: "新作はまず Instagram で、ミュージックビデオは YouTube で公開しています。" },
  "zh-CN": { title: "关注 WHATIF", body: "新作品首先发布在 Instagram，音乐视频发布在 YouTube。" },
  "zh-TW": { title: "追蹤 WHATIF", body: "新作品首先發布在 Instagram，音樂影片發布在 YouTube。" },
  ko: { title: "WHATIF 팔로우", body: "신작은 Instagram에 먼저, 뮤직비디오는 YouTube에 공개합니다." },
};

// The official accounts, as a block on the work page.
export function FollowWhatif() {
  const { lang } = useLanguage();
  const t = COPY[lang];

  return (
    <div className="mt-5 border-t border-border pt-5">
      <p className="text-xs font-medium text-foreground">{t.title}</p>
      <p className="mt-1 text-xs leading-5 text-muted">{t.body}</p>
      <div className="mt-3 flex flex-col gap-2">
        {sharedSocialLinks.map((social) => (
          <a
            key={social.href}
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-press flex items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-hover"
          >
            <SocialIcon name={social.icon} className="h-4 w-4" />
            <span className="font-medium">{social.label}</span>
            <span className="ml-auto text-xs text-muted">@{social.handle} ↗</span>
          </a>
        ))}
      </div>
    </div>
  );
}
