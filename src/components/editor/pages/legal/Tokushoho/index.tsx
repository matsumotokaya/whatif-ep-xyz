'use client';

import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { EnglishContent } from './content/EnglishContent';
import { JapaneseContent } from './content/JapaneseContent';
import { KoreanContent } from './content/KoreanContent';
import { ChineseSimplifiedContent } from './content/ChineseSimplifiedContent';
import { ChineseTraditionalContent } from './content/ChineseTraditionalContent';
import { WhatifPublicPageLayout } from '@/components/WhatifPublicPageLayout';
import { resolvePageLanguage } from '../../../utils/pageLanguage';

export function Tokushoho() {
  const { i18n } = useTranslation();
  const pageLanguage = resolvePageLanguage(i18n.resolvedLanguage ?? i18n.language);

  // A direct return from hosted Checkout can arrive before the localized
  // content mounts, so the browser may miss its initial anchor scroll.
  useEffect(() => {
    if (window.location.hash !== '#refunds') return;
    const frame = requestAnimationFrame(() => document.getElementById('refunds')?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [pageLanguage]);

  const content = {
    en: <EnglishContent />,
    ja: <JapaneseContent />,
    ko: <KoreanContent />,
    'zh-CN': <ChineseSimplifiedContent />,
    'zh-TW': <ChineseTraditionalContent />,
  }[pageLanguage];

  const title = {
    en: 'Specified Commercial Transactions Act',
    ja: '特定商取引法に基づく表記',
    ko: '특정상거래법 표기',
    'zh-CN': '特定商业交易法表记',
    'zh-TW': '特定商業交易法表記',
  }[pageLanguage];

  const lastUpdated = {
    en: 'Last Updated: December 19, 2026',
    ja: '最終更新日: 2026年12月19日',
    ko: '최종 업데이트: 2026년 12월 19일',
    'zh-CN': '最后更新: 2026年12月19日',
    'zh-TW': '最後更新: 2026年12月19日',
  }[pageLanguage];

  return (
    <WhatifPublicPageLayout title={title} description={lastUpdated} contentClassName="space-y-6">
      {content}
    </WhatifPublicPageLayout>
  );
}
