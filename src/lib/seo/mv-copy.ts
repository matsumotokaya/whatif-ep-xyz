// Title, description and text for an MV work page.

import {
  episodePath,
  formatDuration,
  type MusicVideo,
} from "@/lib/music-videos";

export interface MvSeo {
  pageTitle: string;
  description: string;
  headline: string;
  bodyEn: string[];
  bodyJa: string[];
}

export function buildMvSeo(video: MusicVideo): MvSeo {
  const length = formatDuration(video.durationSeconds);
  return {
    pageTitle: `${video.titleJa} (${video.titleEn}) — Music Video`,
    headline: `${video.titleEn} — WHATIF Music Video`,
    description: `“${video.titleJa}” (${video.titleEn}), a WHATIF music video set to the artwork of EPISODE ${video.episodeCode}. ${video.summaryEn}`.slice(0, 160),
    bodyEn: [
      `“${video.titleJa}” (${video.titleEn}) is a WHATIF music video, ${length} long. ${video.summaryEn}`,
      `The video is built on the artwork of EPISODE ${video.episodeCode}, which you can open from this page with its variants and wallpapers. The song is an original by WHATIF, with lyrics by WHATIF and music generated with Suno.`,
    ],
    bodyJa: [
      `「${video.titleJa}」（${video.titleEn}）は、WHATIF のミュージックビデオです（${length}）。${video.summaryJa}`,
      `映像は EPISODE ${video.episodeCode} のアートワークで構成しています。元の作品は、バリエーションや壁紙とあわせてこのページから開けます。作詞は WHATIF、曲は Suno で生成したオリジナルです。`,
    ],
  };
}

export const mvArtworkPath = episodePath;
