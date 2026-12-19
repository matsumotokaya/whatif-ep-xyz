'use client';

import { VisitExclusion } from '@/components/VisitExclusion';
import { useTranslation } from 'react-i18next';
import { EnglishContent } from './content/EnglishContent';
import { JapaneseContent } from './content/JapaneseContent';
import { KoreanContent } from './content/KoreanContent';
import { ChineseSimplifiedContent } from './content/ChineseSimplifiedContent';
import { ChineseTraditionalContent } from './content/ChineseTraditionalContent';
import { WhatifPublicPageLayout } from '@/components/WhatifPublicPageLayout';
import { resolvePageLanguage } from '../../../utils/pageLanguage';

export function PrivacyPolicy() {
  const { i18n } = useTranslation();
  const pageLanguage = resolvePageLanguage(i18n.resolvedLanguage ?? i18n.language);

  const signInInfo = {
    ja: '未ログインでギャラリー、作品詳細、テンプレート一覧、Aboutを開いたとき、Google One Tapの案内のためGoogleの認証スクリプトを読み込むことがあります。ログインは任意です。下の除外設定はアクセス解析だけに適用されます。',
    en: 'When signed out, you may see Google One Tap on gallery, artwork, template and About pages. These pages may load a Google sign-in script. Signing in is optional. The setting below only affects analytics.',
    ko: '로그아웃 상태에서 갤러리, 작품, 템플릿 목록, 소개 페이지는 Google One Tap 안내를 위해 Google 인증 스크립트를 불러올 수 있습니다. 로그인은 선택 사항이며 아래 설정은 방문 분석에만 적용됩니다.',
    'zh-CN': '未登录时，画廊、作品详情、模板列表和关于页面可能会加载 Google 登录脚本以显示 Google One Tap 提示。登录是可选的。下方设置仅适用于访问统计。',
    'zh-TW': '未登入時，藝廊、作品詳情、範本列表及關於頁面可能會載入 Google 登入指令碼以顯示 Google One Tap 提示。登入為選用功能。下方設定僅適用於訪問統計。',
  }[pageLanguage];

  const content = {
    en: <EnglishContent />,
    ja: <JapaneseContent />,
    ko: <KoreanContent />,
    'zh-CN': <ChineseSimplifiedContent />,
    'zh-TW': <ChineseTraditionalContent />,
  }[pageLanguage];

  const title = {
    en: 'Privacy Policy',
    ja: 'プライバシーポリシー',
    ko: '개인정보처리방침',
    'zh-CN': '隐私政策',
    'zh-TW': '隱私權政策',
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
      <p className="text-sm leading-relaxed">{signInInfo}</p>
      <VisitExclusion />
    </WhatifPublicPageLayout>
  );
}
