import type { Language } from "@/context/LanguageContext";

export type SharedHeaderLanguage = Language;
export type SharedNavItemKey =
  | "shop"
  | "works"
  | "templates"
  | "premium"
  | "club"
  | "about";
export type SharedAccountItemKey =
  | "account"
  | "adminDashboard"
  | "contentFactory"
  | "videoFactory"
  | "lab"
  | "addEpisode"
  | "logout";

// Menu (2026-11-14): Works = the gallery (all series), Design Templates = the
// IMAGINE editor entry (/imagine). The external Store link lives in the footer.
// The Club (2026-12-17) is a legacy service for Instagram subscribers only: it
// sits below the main items, small and grey, so new visitors do not land there.
export const sharedNavItems: Array<{
  key: SharedNavItemKey;
  href: string;
  /** Path prefix that marks the item active (defaults to href). */
  activePrefix?: string;
  external?: boolean;
  /** Shown as a small grey note under the main items. */
  legacy?: boolean;
}> = [
  { key: "works", href: "/works/recommend", activePrefix: "/works" },
  { key: "shop", href: "/shop" },
  { key: "templates", href: "/imagine" },
  { key: "premium", href: "/plans" },
  { key: "about", href: "/about" },
  { key: "club", href: "/the-club", legacy: true },
];

// Official WHATIF accounts, in menu order (also the work page's follow block).
export const sharedSocialLinks = [
  {
    href: "https://www.instagram.com/whatif.ep/",
    label: "Instagram",
    icon: "instagram",
    handle: "whatif.ep",
  },
  {
    href: "https://www.youtube.com/@WHATIF-u3t",
    label: "YouTube",
    icon: "youtube",
    handle: "WHATIF-u3t",
  },
  {
    href: "https://www.threads.com/@whatif.ep",
    label: "Threads",
    icon: "threads",
    handle: "whatif.ep",
  },
] as const;

export const sharedChromeCopy: Record<
  SharedHeaderLanguage,
  Record<
    SharedAccountItemKey | "menu" | "login",
    string
  >
> = {
  en: {
    menu: "Menu",
    login: "Log in",
    logout: "Log out",
    account: "My account",
    adminDashboard: "Admin dashboard",
    contentFactory: "Content Factory",
    videoFactory: "Video Factory",
    lab: "LAB",
    addEpisode: "Add episode",
  },
  ja: {
    menu: "メニュー",
    login: "サインイン",
    logout: "ログアウト",
    account: "マイアカウント",
    adminDashboard: "Admin Dashboard",
    contentFactory: "Content Factory",
    videoFactory: "Video Factory",
    lab: "LAB",
    addEpisode: "エピソードを追加",
  },
  "zh-CN": {
    menu: "菜单",
    login: "登录",
    logout: "退出登录",
    account: "我的账户",
    adminDashboard: "管理后台",
    contentFactory: "Content Factory",
    videoFactory: "Video Factory",
    lab: "LAB",
    addEpisode: "添加作品",
  },
  "zh-TW": {
    menu: "選單",
    login: "登入",
    logout: "登出",
    account: "我的帳戶",
    adminDashboard: "管理後台",
    contentFactory: "Content Factory",
    videoFactory: "Video Factory",
    lab: "LAB",
    addEpisode: "新增作品",
  },
  ko: {
    menu: "메뉴",
    login: "로그인",
    logout: "로그아웃",
    account: "내 계정",
    adminDashboard: "관리 대시보드",
    contentFactory: "Content Factory",
    videoFactory: "Video Factory",
    lab: "LAB",
    addEpisode: "에피소드 추가",
  },
};

export const sharedNavCopy: Record<
  SharedHeaderLanguage,
  Record<SharedNavItemKey, { label: string; description: string }>
> = {
  en: {
    works: { label: "Gallery", description: "Explore illustrations and short videos." },
    shop: { label: "Wallpaper Shop · $1 each", description: "Get a logo-free wallpaper pack for your phone and desktop." },
    templates: { label: "Templates", description: "Add your name, change colors and save your design." },
    premium: { label: "WHATIF Premium", description: "Unlimited wallpapers and premium design assets for $3 a month." },
    about: { label: "About WHATIF", description: "Learn how to buy a wallpaper or create your own." },
    club: {
      label: "THE CLUB",
      description:
        "Legacy service, only for members who subscribed on Instagram.",
    },
  },
  ja: {
    works: { label: "ギャラリー", description: "イラストやショート動画を見る。" },
    shop: { label: "壁紙ショップ　各 $1", description: "スマホ・PC用のロゴなし壁紙を買う。" },
    templates: { label: "テンプレート", description: "名前を入れたり、色を変えたりして自分のデザインを作る。" },
    premium: { label: "WHATIF Premium", description: "月額$3で壁紙がダウンロードし放題。限定のテンプレートや素材も使えます。" },
    about: { label: "WHATIFについて", description: "壁紙の買い方とデザインの作り方。" },
    club: {
      label: "THE CLUB",
      description:
        "Instagramでサブスクに加入された方専用の旧サービスです。",
    },
  },
  "zh-CN": {
    works: { label: "画廊", description: "浏览插画和短视频。" },
    shop: { label: "壁纸商店 · 每款 $1", description: "购买手机和电脑用的无标志壁纸。" },
    templates: { label: "模板", description: "添加名字、更改颜色并保存设计。" },
    premium: { label: "WHATIF Premium", description: "每月 $3，无限下载壁纸并使用高级模板和素材。" },
    about: { label: "关于 WHATIF", description: "了解如何购买壁纸或自己制作。" },
    club: {
      label: "THE CLUB",
      description:
        "旧服务，仅限在 Instagram 订阅的会员使用。",
    },
  },
  "zh-TW": {
    works: { label: "藝廊", description: "瀏覽插畫與短片。" },
    shop: { label: "桌布商店 · 每款 $1", description: "購買手機與電腦用的無標誌桌布。" },
    templates: { label: "範本", description: "加上名字、更換顏色並儲存設計。" },
    premium: { label: "WHATIF Premium", description: "每月 $3，無限下載桌布並使用進階範本與素材。" },
    about: { label: "關於 WHATIF", description: "了解如何購買桌布或自行設計。" },
    club: {
      label: "THE CLUB",
      description:
        "舊服務，僅限在 Instagram 訂閱的會員使用。",
    },
  },
  ko: {
    works: { label: "갤러리", description: "일러스트와 짧은 영상을 감상하세요." },
    shop: { label: "배경화면 스토어 · 각 $1", description: "로고 없는 스마트폰 및 PC 배경화면을 구매하세요." },
    templates: { label: "템플릿", description: "이름을 넣고 색상을 바꿔 나만의 디자인을 만드세요." },
    premium: { label: "WHATIF Premium", description: "월 $3로 배경화면을 무제한 다운로드하고 프리미엄 템플릿과 소재를 이용하세요." },
    about: { label: "WHATIF 소개", description: "배경화면 구매 및 디자인 방법을 알아보세요." },
    club: {
      label: "THE CLUB",
      description:
        "Instagram에서 구독하신 회원 전용 이전 서비스입니다.",
    },
  },
};

export function resolveSharedHeaderLanguage(language: string | undefined): SharedHeaderLanguage {
  if (!language) return "en";
  if (language === "ja") return "ja";
  if (language === "ko") return "ko";
  if (language === "zh-TW" || language === "zh-HK" || language === "zh-Hant") {
    return "zh-TW";
  }
  if (language.startsWith("zh")) return "zh-CN";
  return "en";
}
