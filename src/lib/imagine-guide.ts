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
  poster: resolveAssetUrl("r2-assets", `guides/imagine/${name}.jpg`),
});

const VIDEOS = {
  en: guideVideo("imagine-guide-en-v3"),
  ja: guideVideo("imagine-guide-ja-v3"),
};

export const imagineGuideVideo = (lang: string): GuideVideo =>
  lang === "ja" ? VIDEOS.ja : VIDEOS.en;

// Short label for the video ("IMAGINE in one minute"), shared by the About
// page caption and the menu banner.
export const IMAGINE_GUIDE_LABEL: Record<string, string> = {
  en: "IMAGINE in one minute",
  ja: "1分でわかるIMAGINE",
  "zh-CN": "一分钟了解 IMAGINE",
  "zh-TW": "一分鐘認識 IMAGINE",
  ko: "1분 만에 알아보는 IMAGINE",
};
