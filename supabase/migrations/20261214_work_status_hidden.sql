-- "hidden": an existing work taken off the site on purpose. It keeps its
-- number, images and records, so it stays distinct from a missing number
-- (a sequence number with no work at all). The gallery, detail pages,
-- sitemap, prev/next links and Recommend only show status = 'published', so
-- nothing else needs to change for hidden works to disappear.
alter table public.works drop constraint if exists works_status_check;
alter table public.works
  add constraint works_status_check
  check (status = any (array['draft'::text, 'published'::text, 'hidden'::text, 'archived'::text]));

-- First set (2026-12-14, user request): Episode 0281, 0298, 0299, 0349, 0361, 0364.
update public.works w
set status = 'hidden', updated_at = now()
from public.work_series s
where s.id = w.series_id
  and s.slug = 'episode'
  and w.display_code in ('0281', '0298', '0299', '0349', '0361', '0364')
  and w.status = 'published';
