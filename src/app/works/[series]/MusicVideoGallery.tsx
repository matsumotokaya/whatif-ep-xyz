import Link from "next/link";
import type { GallerySeries } from "@/lib/types";
import { GallerySeriesSelect } from "@/components/GallerySeriesSelect";
import { YouTubePlayer } from "@/components/YouTubePlayer";
import { SaveButton } from "@/components/SaveButton";
import { SavedWorksProvider } from "@/context/SavedWorksContext";
import {
  MUSIC_VIDEOS,
  MUSIC_VIDEO_CHANNEL_URL,
  episodePath,
  formatDuration,
  youtubeThumbnailUrl,
  youtubeWatchUrl,
} from "@/lib/music-videos";

function formatDate(iso: string): string {
  // Dates are recorded in JST; show the calendar day of the release there.
  return iso.slice(0, 10).replace(/-/g, ".");
}

export interface MusicVideoWorkRef {
  id: string;
  displayCode: string;
}

/** The MV gallery mode: WHATIF music videos as YouTube cards. */
export function MusicVideoGallery({
  series,
  works,
}: {
  series: GallerySeries[];
  /** The "mv" work behind each video, by YouTube id. */
  works: Record<string, MusicVideoWorkRef>;
}) {
  return (
    <SavedWorksProvider hydrateUrl="/api/works/mv/user-state">
    <div>
      <div className="sticky top-14 z-40 -mx-3 bg-background sm:-mx-5">
        <div className="flex items-center gap-2 px-3 pt-3 pb-1 sm:px-5">
          <GallerySeriesSelect series={series} selectedSlug="mv" variant="pill" />
          <a
            href={MUSIC_VIDEO_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-press inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-foreground/[0.06] px-4 text-sm font-medium text-foreground transition-colors hover:bg-foreground/10"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 text-[#ff0033]" fill="currentColor">
              <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
            </svg>
            YouTube
          </a>
        </div>
      </div>

      <div className="mb-4 mt-3 flex flex-wrap items-baseline gap-x-2 text-sm">
        <h1 className="flex items-baseline gap-x-2">
          <span className="font-semibold text-foreground">Works</span>
          <span aria-hidden="true" className="text-muted">·</span>
          <span className="text-muted">MV</span>
        </h1>
        <span aria-hidden="true" className="text-muted">·</span>
        <p className="tabular-nums text-muted">{MUSIC_VIDEOS.length} videos</p>
      </div>

      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {MUSIC_VIDEOS.map((video) => {
          const work = works[video.youtubeId];
          return (
          <li
            key={video.youtubeId}
            id={`mv-${video.youtubeId}`}
            className="overflow-hidden rounded-2xl border border-border bg-surface/40"
          >
            <YouTubePlayer
              videoId={video.youtubeId}
              title={`${video.titleJa} — ${video.titleEn}`}
              thumbnailUrl={youtubeThumbnailUrl(video)}
            />
            <div className="flex flex-col gap-2 px-4 py-3">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-base font-semibold text-foreground">
                  {work ? (
                    <Link href={`/works/mv/${work.displayCode}`} className="hover:underline">
                      {video.titleJa}
                    </Link>
                  ) : (
                    video.titleJa
                  )}
                  <span className="ml-2 text-sm font-normal text-muted">{video.titleEn}</span>
                </h2>
                {work && <SaveButton workId={work.id} size="card" />}
              </div>
              <div>
                <p className="mt-1 text-xs text-muted">
                  <span lang="en">{video.summaryEn}</span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                <time dateTime={video.publishedAt} className="font-mono">{formatDate(video.publishedAt)}</time>
                <span className="font-mono">{formatDuration(video.durationSeconds)}</span>
                <Link
                  href={episodePath(video)}
                  className="rounded-full border border-border px-2.5 py-0.5 text-foreground transition-colors hover:bg-surface-hover"
                >
                  Artwork: EPISODE {video.episodeCode}
                </Link>
                <a
                  href={youtubeWatchUrl(video)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto underline-offset-2 hover:text-foreground hover:underline"
                >
                  Watch on YouTube ↗
                </a>
              </div>
            </div>
          </li>
          );
        })}
      </ul>
    </div>
    </SavedWorksProvider>
  );
}
