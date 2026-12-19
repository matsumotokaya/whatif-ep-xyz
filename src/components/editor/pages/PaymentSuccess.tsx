'use client';

// Stripe checkout return page, ported from IMAGINE's src/pages/PaymentSuccess.tsx (M4).
//
// Differences from the IMAGINE original:
// - Navigation away from this page is a FULL page load (window.location)
//   instead of a client-side route push. The consolidated app keeps the
//   profile (subscription tier) in the root AuthProvider, which fetches it
//   once per session — a full reload is what refreshes the premium flag right
//   after checkout. This replaces the react-query `profiles` invalidation the
//   IMAGINE original relied on.

import { finishCheckout } from "@/lib/checkout-events";
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from '@/components/editor/lib/router';
import { useTranslation } from 'react-i18next';

function resolveReturnTarget(rawTarget: string | null) {
  if (!rawTarget) {
    return '/';
  }

  try {
    const url = new URL(rawTarget, window.location.origin);
    const allowedOrigins = new Set([
      window.location.origin,
      'https://whatif-ep.xyz',
      'http://localhost:3710',
    ]);

    if (!allowedOrigins.has(url.origin)) {
      return '/';
    }

    if (url.origin === window.location.origin) {
      return `${url.pathname}${url.search}${url.hash}`;
    }

    return url.toString();
  } catch {
    return '/';
  }
}

export const PaymentSuccess = () => {
  const { t } = useTranslation(['message', 'common']);
  const [searchParams] = useSearchParams();
  const [countdown, setCountdown] = useState(5);
  const [phase, setPhase] = useState<'confirming' | 'success' | 'error'>(() =>
    searchParams.get('session_id') ? 'confirming' : 'error'
  );
  const movedRef = useRef(false);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    let active = true;

    if (!sessionId) {
      return () => {
        active = false;
      };
    }

    const confirm = async () => {
      for (let attempt = 0; attempt < 5 && active; attempt += 1) {
        try {
          const response = await fetch('/api/subscription/confirm', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sessionId }),
          });
          const payload = await response.json().catch(() => null);
          if (response.ok && payload?.tier === 'premium') {
            if (active) {
              finishCheckout('premium', 'paid');
              setPhase('success');
            }
            return;
          }
          if (response.status !== 202) {
            break;
          }
        } catch {
          // A short retry window covers webhook/database propagation.
        }
        await new Promise((resolve) => window.setTimeout(resolve, 1_000));
      }
      if (active) {
        finishCheckout('premium', 'unconfirmed');
        setPhase('error');
      }
    };
    void confirm();

    return () => {
      active = false;
    };
  }, [searchParams]);

  useEffect(() => {
    if (phase !== 'success') return;
    const returnTarget = resolveReturnTarget(searchParams.get('return_to'));
    const timer = window.setInterval(() => {
      setCountdown((previous) => {
        if (previous <= 1) {
          window.clearInterval(timer);
          if (!movedRef.current) {
            movedRef.current = true;
            window.location.replace(returnTarget);
          }
          return 0;
        }
        return previous - 1;
      });
    }, 1_000);
    return () => window.clearInterval(timer);
  }, [phase, searchParams]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 text-center">
        {/* Verified status icon */}
        <div className="mb-6">
          <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full ${
            phase === 'error'
              ? 'bg-red-500'
              : 'bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600'
          }`}>
            {phase === 'confirming' ? (
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-white/40 border-t-white" />
            ) : (
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d={phase === 'success' ? 'M5 13l4 4L19 7' : 'M6 18L18 6M6 6l12 12'}
                />
              </svg>
            )}
          </div>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-bold text-gray-900 mb-3">
          {phase === 'success'
            ? `🎉 ${t('message:success.upgradeComplete')}`
            : phase === 'confirming'
              ? t('message:success.upgradeConfirming')
              : t('message:error.upgradeVerificationTitle')}
        </h1>

        {/* Message */}
        <p className="text-gray-600 mb-6">
          {phase === 'success'
            ? t('message:success.welcomePremium')
            : phase === 'confirming'
              ? t('message:success.upgradeConfirmingDescription')
              : t('message:error.upgradeVerificationDescription')}
        </p>

        {/* Features List */}
        {phase === 'success' ? <div className="bg-gradient-to-r from-yellow-50 to-amber-50 rounded-xl p-6 mb-6 text-left">
          <h2 className="text-lg font-bold text-gray-900 mb-3">
            ✨ {t('message:success.premiumFeatures')}
          </h2>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-start gap-2">
              <span className="text-amber-500 mt-0.5">✓</span>
              <span>{t('message:success.feature1')}</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-500 mt-0.5">✓</span>
              <span>{t('message:success.feature2')}</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-500 mt-0.5">✓</span>
              <span>{t('message:success.feature3')}</span>
            </li>
          </ul>
        </div> : null}

        {/* Redirect Message */}
        {phase === 'success' ? (
          <p className="text-gray-500 text-sm mb-4">
            {t('message:success.redirecting', { seconds: countdown })}
          </p>
        ) : null}

        {/* Manual Redirect Button */}
        <button
          onClick={() => {
            const returnTarget = resolveReturnTarget(searchParams.get('return_to'));
            window.location.replace(returnTarget);
          }}
          className="w-full px-6 py-3 bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600 hover:from-yellow-500 hover:via-amber-600 hover:to-yellow-700 text-white font-bold rounded-lg transition-all shadow-lg hover:shadow-xl"
        >
          {t('common:button.back')}
        </button>
      </div>
    </div>
  );
};
