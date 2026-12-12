-- MV series: WHATIF music videos on YouTube, registered as works so they can
-- be saved (work_saves) and picked for Recommend like any other work.
-- The gallery reads the extra metadata (English title, summary, length,
-- source episode) from src/lib/music-videos.ts, keyed by the YouTube id.

alter table public.work_variants
  add column if not exists youtube_video_id text;

comment on column public.work_variants.youtube_video_id is
  'YouTube video id (11 chars). When set, the work is played with the YouTube player instead of an image or a hosted video.';

insert into public.work_series (slug, name, route_base, number_padding, sort_order, is_public)
values ('mv', 'MV', '/works/mv', 4, 40, true)
on conflict (slug) do nothing;

-- Oldest first, so sequence numbers follow the release order.
with mv(seq, youtube_id, title, released_on, published_at) as (
  values
    (1, '44EnGbBozcM', '今夜だけは違う', date '2026-10-04', timestamptz '2026-10-04T15:10:03+09:00'),
    (2, '-oR4EUaM3do', 'お別れなら次回', date '2026-10-10', timestamptz '2026-10-10T21:42:33+09:00'),
    (3, 'ddGvp43COlE', 'まだ温かい', date '2026-10-18', timestamptz '2026-10-18T13:45:32+09:00'),
    (4, 'wyU6A3FHihQ', 'ほぼほぼ確定', date '2026-11-29', timestamptz '2026-11-29T09:52:44+09:00')
),
series as (
  select id from public.work_series where slug = 'mv'
),
inserted_works as (
  insert into public.works (series_id, sequence_number, display_code, title, released_on, status, published_at)
  select series.id, mv.seq, lpad(mv.seq::text, 4, '0'), mv.title, mv.released_on, 'published', mv.published_at
  from mv cross join series
  on conflict (series_id, sequence_number) do nothing
  returning id, sequence_number, display_code
)
insert into public.work_variants (
  work_id, variant_number, display_code, variant_type, original_storage_key,
  thumbnail_storage_key, width, height, status, sort_order, is_primary, youtube_video_id
)
select
  w.id, 1, w.display_code || '-1', 'video',
  'https://i.ytimg.com/vi/' || mv.youtube_id || '/maxresdefault.jpg',
  'https://i.ytimg.com/vi/' || mv.youtube_id || '/maxresdefault.jpg',
  1280, 720, 'ready', 0, true, mv.youtube_id
from inserted_works w
join mv on mv.seq = w.sequence_number;
