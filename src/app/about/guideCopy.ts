import type { Language } from "@/context/LanguageContext";

type Guide = {
  intro: string;
  gallery: string;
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
      "WHATIFは、AIを使って制作したオリジナルイラストを、壁紙やデザイン素材として楽しめるサイトです。好きな作品をそのまま壁紙にしたり、テンプレートに自分の名前を入れたりできます。",
    gallery: "ギャラリーを見る",
    shop: "壁紙を買う",
    create: "テンプレートで作る",
    pack: "好きな絵を、毎日の壁紙に。",
    checkout:
      "ロゴやクレジットのない高画質な壁紙を、絵柄ごとに1米ドルで購入できます。画像を選んで収録サイズを確認し、カードでお支払いください。登録不要の買い切りで、ダウンロードリンクはメールで届きます。",
    browse: "壁紙ショップを見る",
    design: "好きな絵に、自分の言葉を。",
    example: "テンプレートの文字を自分の名前に変えると、オリジナルの待ち受けが作れます。SNSのヘッダーやアイコン、動画のサムネイルもブラウザで編集できます。",
    steps: [
      "作りたいサイズを選び、FREEのテンプレートを開きます。",
      "文字を書き換え、色や位置を調整します。",
      "完成したデザインをPNGで保存します。",
    ],
    start: "テンプレートを選ぶ",
    phone: "スマホ壁紙のテンプレート",
    video: "1分でわかるテンプレートの使い方",
    premium:
      "無料テンプレートで作成できます。月額3米ドルのPremiumでは、有料テンプレートや素材を使えて、WHATIFの有料壁紙もダウンロードし放題です。",
    plans: "無料とPremiumを比較",
  },
  en: {
    intro:
      "Explore original AI-assisted illustrations, wallpapers and design assets from WHATIF. Pick a favorite for your screen or add your own words to a template.",
    gallery: "Browse the gallery",
    shop: "Shop wallpapers",
    create: "Use a template",
    pack: "Take your favorite art to your phone or desktop.",
    checkout:
      "Each high-resolution, logo-free design costs US$1. Select a pack to check the sizes, then pay by card. It’s a one-time purchase with no account required. Your download link arrives by email.",
    browse: "Browse all wallpapers",
    design: "Your words on the art you love.",
    example: "Replace the title on a template with your name to create a lock screen. You can also design a social header, profile icon or video thumbnail in your browser.",
    steps: [
      "Pick a size and open a FREE template.",
      "Change the text, colors and layout.",
      "Save the finished design as a PNG.",
    ],
    start: "Browse templates",
    phone: "Phone wallpaper templates",
    video: "How to edit a template in one minute",
    premium:
      "Start with free templates. Premium costs US$3 a month and includes premium templates, design assets and unlimited WHATIF wallpaper downloads.",
    plans: "Compare Free and Premium",
  },
  "zh-CN": {
    intro:
      "WHATIF 是以编号系列发布原创插画的 AI 艺术项目。你可以把喜欢的作品设为壁纸，也可以加上自己的文字，创作专属设计。",
    gallery: "浏览画廊",
    shop: "购买壁纸",
    create: "用模板创作",
    pack: "让喜欢的作品出现在手机和电脑上。",
    checkout:
      "每款高清无标志壁纸只需 1 美元。选择作品查看尺寸，刷卡付款后，下载链接会发送到你的邮箱。一次性购买，无需注册。",
    browse: "浏览壁纸商店",
    design: "喜欢的插画，配上你的文字。",
    example: "把模板中的标题换成自己的名字，就能做出专属锁屏。还可以在浏览器中设计社交平台横幅、头像和视频缩略图。",
    steps: ["选择尺寸并打开 FREE 模板。", "修改文字、颜色和位置。", "将设计保存为 PNG。"],
    start: "选择模板",
    phone: "手机壁纸模板",
    video: "一分钟学会编辑模板",
    premium:
      "可以从免费模板开始。Premium 每月 3 美元，包含高级模板、设计素材和无限次下载 WHATIF 壁纸。",
    plans: "比较免费版和 Premium",
  },
  "zh-TW": {
    intro:
      "WHATIF 是以編號系列發表原創插畫的 AI 藝術計畫。你可以把喜愛的作品設為桌布，或加上自己的文字，創作專屬設計。",
    gallery: "瀏覽藝廊",
    shop: "購買桌布",
    create: "用範本創作",
    pack: "讓喜愛的作品出現在手機和電腦上。",
    checkout:
      "每款高畫質無標誌桌布只需 1 美元。選擇作品查看尺寸，刷卡付款後，下載連結會寄到你的信箱。一次買斷，無需註冊。",
    browse: "瀏覽桌布商店",
    design: "喜歡的插畫，配上你的文字。",
    example: "把範本的標題換成自己的名字，就能做出專屬鎖定畫面。也可以在瀏覽器中設計社群封面、頭像和影片縮圖。",
    steps: ["選擇尺寸並開啟 FREE 範本。", "修改文字、顏色和位置。", "將設計儲存為 PNG。"],
    start: "選擇範本",
    phone: "手機桌布範本",
    video: "一分鐘學會編輯範本",
    premium:
      "可以從免費範本開始。Premium 每月 3 美元，包含進階範本、設計素材和無限次下載 WHATIF 桌布。",
    plans: "比較免費版和 Premium",
  },
  ko: {
    intro:
      "WHATIF는 AI를 활용한 오리지널 일러스트를 에피소드 번호와 함께 공개하는 아트 프로젝트입니다. 좋아하는 작품을 배경화면으로 쓰거나 글자를 넣어 나만의 디자인을 만들어 보세요.",
    gallery: "갤러리 보기",
    shop: "배경화면 구매",
    create: "템플릿으로 만들기",
    pack: "좋아하는 작품을 휴대폰과 PC 화면에.",
    checkout:
      "로고 없는 고화질 배경화면 한 디자인을 미화 1달러에 구매할 수 있습니다. 원하는 작품의 크기를 확인하고 카드로 결제하면 이메일로 다운로드 링크가 도착합니다. 가입 없이 한 번만 결제합니다.",
    browse: "배경화면 스토어 보기",
    design: "좋아하는 그림에 나만의 문구를.",
    example: "템플릿에 내 이름을 넣어 나만의 잠금 화면을 만들어 보세요. 브라우저에서 SNS 헤더, 아이콘, 영상 썸네일도 디자인할 수 있습니다.",
    steps: [
      "크기를 선택하고 FREE 템플릿을 엽니다.",
      "문구와 색상, 위치를 바꿉니다.",
      "완성된 디자인을 PNG로 저장합니다.",
    ],
    start: "템플릿 선택",
    phone: "휴대폰 배경화면 템플릿",
    video: "1분 만에 배우는 템플릿 편집",
    premium:
      "무료 템플릿으로 시작하세요. 월 미화 3달러의 Premium으로 유료 템플릿과 소재를 사용하고 WHATIF 배경화면을 무제한 다운로드할 수 있습니다.",
    plans: "무료와 Premium 비교",
  },
};
