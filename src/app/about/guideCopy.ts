import type { Language } from "@/context/LanguageContext";

type Guide = {
  intro: string;
  gallery: string;
  art: string;
  shop: string;
  create: string;
  pack: string;
  checkout: string;
  browse: string;
  design: string;
  example: string;
  steps: string[];
  start: string;
  phone: string;
  video: string;
  premium: string;
  plans: string;
};
export const guide: Record<Language, Guide> = {
  ja: {
    intro:
      "WHATIFは、AIを使ったオリジナルイラストを一作ずつ、エピソード番号とともに発表するアートプロジェクトです。好きな作品を壁紙にしたり、文字を入れて自分だけのデザインを作ったりできます。",
    gallery: "ギャラリーを見る",
    art: "オープニングを見る",
    shop: "壁紙を買う",
    create: "IMAGINEで作る",
    pack: "好きな絵を、毎日の壁紙に。",
    checkout:
      "ロゴやクレジットのない高画質な壁紙を、絵柄ごとに1米ドルで購入できます。画像を選んで収録サイズを確認し、カードでお支払いください。登録不要の買い切りで、ダウンロードリンクはメールで届きます。",
    browse: "壁紙のある作品をすべて見る",
    design: "好きな絵に、自分の言葉を。",
    example:
      "IMAGINEはブラウザで使えるデザインツールです。例えば、イラストのタイトルを自分の名前に変えて、オリジナルの待ち受けを作れます。SNSのヘッダーやアイコン、動画のサムネイルにも使えます。",
    steps: [
      "作りたいサイズを選び、FREEのテンプレートを開きます。",
      "文字を書き換え、色や位置を調整します。",
      "完成したデザインをPNGで保存します。",
    ],
    start: "IMAGINEを開く",
    phone: "スマホ壁紙のテンプレート",
    video: "1分でわかるIMAGINE",
    premium:
      "無料テンプレートで作成できます。月額3米ドルのPremiumでは、有料テンプレートや素材を使えて、WHATIFの有料壁紙もダウンロードし放題です。",
    plans: "無料とPremiumを比較",
  },
  en: {
    intro:
      "WHATIF is an AI art project that publishes original illustrations as numbered episodes. Pick a favorite for your screen or add your own words to make a personal design.",
    gallery: "Browse the gallery",
    art: "Watch the opening",
    shop: "Shop wallpapers",
    create: "Create with IMAGINE",
    pack: "Take your favorite art to your phone or desktop.",
    checkout:
      "Each high-resolution, logo-free design costs US$1. Select a pack to check the sizes, then pay by card. It’s a one-time purchase with no account required. Your download link arrives by email.",
    browse: "Browse all works with wallpapers",
    design: "Your words on the art you love.",
    example:
      "IMAGINE is a design tool that runs in your browser. Replace a title with your name to create a lock screen, or design a social header, profile icon or video thumbnail.",
    steps: [
      "Pick a size and open a FREE template.",
      "Change the text, colors and layout.",
      "Save the finished design as a PNG.",
    ],
    start: "Open IMAGINE",
    phone: "Phone wallpaper templates",
    video: "IMAGINE in one minute",
    premium:
      "Start with free templates. Premium costs US$3 a month and includes premium templates, design assets and unlimited WHATIF wallpaper downloads.",
    plans: "Compare Free and Premium",
  },
  "zh-CN": {
    intro:
      "WHATIF 是以编号系列发布原创插画的 AI 艺术项目。你可以把喜欢的作品设为壁纸，也可以加上自己的文字，创作专属设计。",
    gallery: "浏览画廊",
    art: "观看开场",
    shop: "购买壁纸",
    create: "用 IMAGINE 创作",
    pack: "让喜欢的作品出现在手机和电脑上。",
    checkout:
      "每款高清无标志壁纸只需 1 美元。选择作品查看尺寸，刷卡付款后，下载链接会发送到你的邮箱。一次性购买，无需注册。",
    browse: "查看所有提供壁纸的作品",
    design: "喜欢的插画，配上你的文字。",
    example:
      "IMAGINE 是浏览器里的设计工具。把标题换成自己的名字，就能做出专属锁屏。还可以设计社交平台横幅、头像和视频缩略图。",
    steps: ["选择尺寸并打开 FREE 模板。", "修改文字、颜色和位置。", "将设计保存为 PNG。"],
    start: "打开 IMAGINE",
    phone: "手机壁纸模板",
    video: "一分钟了解 IMAGINE",
    premium:
      "可以从免费模板开始。Premium 每月 3 美元，包含高级模板、设计素材和无限次下载 WHATIF 壁纸。",
    plans: "比较免费版和 Premium",
  },
  "zh-TW": {
    intro:
      "WHATIF 是以編號系列發表原創插畫的 AI 藝術計畫。你可以把喜愛的作品設為桌布，或加上自己的文字，創作專屬設計。",
    gallery: "瀏覽藝廊",
    art: "觀看開場",
    shop: "購買桌布",
    create: "用 IMAGINE 創作",
    pack: "讓喜愛的作品出現在手機和電腦上。",
    checkout:
      "每款高畫質無標誌桌布只需 1 美元。選擇作品查看尺寸，刷卡付款後，下載連結會寄到你的信箱。一次買斷，無需註冊。",
    browse: "查看所有提供桌布的作品",
    design: "喜歡的插畫，配上你的文字。",
    example:
      "IMAGINE 是在瀏覽器使用的設計工具。把標題換成自己的名字，就能做出專屬鎖定畫面。也可以設計社群封面、頭像和影片縮圖。",
    steps: ["選擇尺寸並開啟 FREE 範本。", "修改文字、顏色和位置。", "將設計儲存為 PNG。"],
    start: "開啟 IMAGINE",
    phone: "手機桌布範本",
    video: "一分鐘認識 IMAGINE",
    premium:
      "可以從免費範本開始。Premium 每月 3 美元，包含進階範本、設計素材和無限次下載 WHATIF 桌布。",
    plans: "比較免費版和 Premium",
  },
  ko: {
    intro:
      "WHATIF는 AI를 활용한 오리지널 일러스트를 에피소드 번호와 함께 공개하는 아트 프로젝트입니다. 좋아하는 작품을 배경화면으로 쓰거나 글자를 넣어 나만의 디자인을 만들어 보세요.",
    gallery: "갤러리 보기",
    art: "오프닝 보기",
    shop: "배경화면 구매",
    create: "IMAGINE으로 만들기",
    pack: "좋아하는 작품을 휴대폰과 PC 화면에.",
    checkout:
      "로고 없는 고화질 배경화면 한 디자인을 미화 1달러에 구매할 수 있습니다. 원하는 작품의 크기를 확인하고 카드로 결제하면 이메일로 다운로드 링크가 도착합니다. 가입 없이 한 번만 결제합니다.",
    browse: "배경화면이 있는 작품 모두 보기",
    design: "좋아하는 그림에 나만의 문구를.",
    example:
      "IMAGINE은 브라우저에서 사용하는 디자인 도구입니다. 제목을 내 이름으로 바꿔 잠금 화면을 만들거나 SNS 헤더, 아이콘, 영상 썸네일을 디자인해 보세요.",
    steps: [
      "크기를 선택하고 FREE 템플릿을 엽니다.",
      "문구와 색상, 위치를 바꿉니다.",
      "완성된 디자인을 PNG로 저장합니다.",
    ],
    start: "IMAGINE 열기",
    phone: "휴대폰 배경화면 템플릿",
    video: "1분 만에 알아보는 IMAGINE",
    premium:
      "무료 템플릿으로 시작하세요. 월 미화 3달러의 Premium으로 유료 템플릿과 소재를 사용하고 WHATIF 배경화면을 무제한 다운로드할 수 있습니다.",
    plans: "무료와 Premium 비교",
  },
};
