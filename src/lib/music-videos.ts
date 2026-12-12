// WHATIF music videos published on YouTube (https://www.youtube.com/@WHATIF-u3t).
// Each one is also a work in the "mv" series (so it can be saved and picked
// for Recommend); the work's variant carries the YouTube id. This list adds
// what the database does not hold: the English title, a one-line summary, the
// length and the Episode artwork the video is built on. Keep the two in step
// (newest first here); docs/MV.md has the steps. Production records live in
// the gen-video repository (projects/whatif/<date>_<slug>-mv/release/).

export interface MusicVideo {
  /** 11-character YouTube video id. */
  youtubeId: string;
  titleJa: string;
  titleEn: string;
  /** The Episode artwork the video is built on. */
  episodeCode: string;
  /** Variant of that episode, when the video uses one other than the first. */
  episodeVariant?: number;
  /** Public release on YouTube, ISO 8601 with offset. */
  publishedAt: string;
  durationSeconds: number;
  /** One line about the video; English and Japanese. */
  summaryEn: string;
  summaryJa: string;
}

export const MUSIC_VIDEOS: MusicVideo[] = [
  {
    youtubeId: "wyU6A3FHihQ",
    titleJa: "ほぼほぼ確定",
    titleEn: "Almost Definitely",
    episodeCode: "0470",
    episodeVariant: 3,
    publishedAt: "2026-11-29T09:52:44+09:00",
    durationSeconds: 169,
    summaryEn: "An original song by WHATIF, set to the artwork of EPISODE 0470.",
    summaryJa: "EPISODE 0470 のアートワークで構成した、WHATIF のオリジナル曲。",
  },
  {
    youtubeId: "ddGvp43COlE",
    titleJa: "まだ温かい",
    titleEn: "Still Warm",
    episodeCode: "0402",
    publishedAt: "2026-10-18T13:45:32+09:00",
    durationSeconds: 142,
    summaryEn: "A floating train, a sunset, and something still warm.",
    summaryJa: "浮かぶ列車と夕暮れ、そしてまだ温かい何か。",
  },
  {
    youtubeId: "-oR4EUaM3do",
    titleJa: "お別れなら次回",
    titleEn: "If It's Goodbye, Next Time",
    episodeCode: "0378",
    publishedAt: "2026-10-10T21:42:33+09:00",
    durationSeconds: 200,
    summaryEn: "An original song by WHATIF, set to the artwork of EPISODE 0378.",
    summaryJa: "EPISODE 0378 のアートワークで構成した、WHATIF のオリジナル曲。",
  },
  {
    youtubeId: "44EnGbBozcM",
    titleJa: "今夜だけは違う",
    titleEn: "Tonight Is Different",
    episodeCode: "0400",
    publishedAt: "2026-10-04T15:10:03+09:00",
    durationSeconds: 197,
    summaryEn: "Two in the morning, moon at my back: the first WHATIF music video.",
    summaryJa: "午前二時、月を背にして。WHATIF 最初のミュージックビデオ。",
  },
];

export const MUSIC_VIDEO_SLUG = "mv";
export const MUSIC_VIDEO_CHANNEL_URL = "https://www.youtube.com/@WHATIF-u3t";

export function musicVideoByYoutubeId(youtubeId: string | null | undefined): MusicVideo | null {
  if (!youtubeId) return null;
  return MUSIC_VIDEOS.find((video) => video.youtubeId === youtubeId) ?? null;
}

export function musicVideoForEpisode(displayCode: string): MusicVideo | null {
  return MUSIC_VIDEOS.find((video) => video.episodeCode === displayCode) ?? null;
}

export function episodePath(video: MusicVideo): string {
  const variant = video.episodeVariant && video.episodeVariant > 1 ? `?variant=${video.episodeVariant}` : "";
  return `/works/episode/${video.episodeCode}${variant}`;
}

export const youtubeWatchUrl = (video: MusicVideo) => `https://www.youtube.com/watch?v=${video.youtubeId}`;
export const youtubeThumbnailUrl = (video: MusicVideo) => `https://i.ytimg.com/vi/${video.youtubeId}/maxresdefault.jpg`;

export function formatDuration(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** ISO 8601 duration for structured data, e.g. PT3M17S. */
export const isoDuration = (seconds: number) => `PT${Math.floor(seconds / 60)}M${seconds % 60}S`;
