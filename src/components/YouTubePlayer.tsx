"use client";

import { useState } from "react";

interface YouTubePlayerProps {
  videoId: string;
  title: string;
  thumbnailUrl: string;
}

/**
 * A YouTube player that loads on demand: the card shows the video's
 * thumbnail and a play button, and the real player (youtube-nocookie) is
 * only embedded once the visitor presses play. A page of cards then costs a
 * few images instead of one heavy iframe per video.
 */
export function YouTubePlayer({ videoId, title, thumbnailUrl }: YouTubePlayerProps) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-black">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play ${title}`}
          className="group absolute inset-0 h-full w-full cursor-pointer"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- remote YouTube thumbnail, served as-is */}
          <img
            src={thumbnailUrl}
            alt={title}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <span className="absolute left-1/2 top-1/2 flex h-14 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl bg-black/70 text-white shadow-lg transition-colors group-hover:bg-[#ff0033]">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7 translate-x-px" fill="currentColor">
              <path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14z" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
