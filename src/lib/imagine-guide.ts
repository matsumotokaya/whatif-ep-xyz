import { resolveAssetUrl } from "./asset-url";

// IMAGINE guide video (about 1 minute, captions burned in, no narration).
// English is the main version; Japanese visitors get the JP version. To
// replace one, upload under a new file name (the files are cached as
// immutable) and change the key here. See docs/IMAGINE_ABOUT_VIDEO.md.

export interface GuideVideo {
  src: string;
  poster: string;
}

const guideVideo = (name: string): GuideVideo => ({
  src: resolveAssetUrl("r2-assets", `guides/imagine/${name}.mp4`),
  poster: "/about-us_002.png",
});

const VIDEOS = {
  en: guideVideo("imagine-guide-en-v3"),
  ja: guideVideo("imagine-guide-ja-v3"),
};

export const imagineGuideVideo = (lang: string): GuideVideo =>
  lang === "ja" ? VIDEOS.ja : VIDEOS.en;

export const IMAGINE_GUIDE_LABEL: Record<string, string> = {
  "ja": "テンプレートの使い方 · 1分",
  "en": "How to edit a template in one minute",
  "zh-CN": "一分钟学会编辑模板",
  "zh-TW": "一分鐘學會編輯範本",
  "ko": "1분 만에 배우는 템플릿 편집",
};
