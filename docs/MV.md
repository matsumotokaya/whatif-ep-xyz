# MV (music videos)

ギャラリーのシリーズ「MV」（`/works/mv`）は、YouTube チャンネル（https://www.youtube.com/@WHATIF-u3t）で公開済みのミュージックビデオを並べる。

MV は2か所で管理する。

- **DB**: シリーズ `mv` の作品（`works` / `work_variants`）。保存（お気に入り）と Recommend はこの作品単位で動く。`work_variants.youtube_video_id` に動画IDを持ち、サムネイルは YouTube の `maxresdefault.jpg` を指す。
- **コード**: `src/lib/music-videos.ts` の `MUSIC_VIDEOS`。英題・一行紹介・長さ・元の Episode 作品など DB に無い情報。YouTube ID で DB の作品と結び付く。

## 新しい MV を追加する

1. YouTube で**一般公開されたこと**を確認する（非公開・限定公開は載せない）。本編のみ、ショートは載せない。
2. `MUSIC_VIDEOS` の**先頭**に1件足す（新しい順）。
   - `youtubeId`: 11文字の動画ID（`https://youtu.be/<id>`）。
   - `titleJa` / `titleEn`: YouTube のタイトルの曲名部分。
   - `episodeCode` / `episodeVariant`: もとにした Episode 作品。バリエーション1以外ならその番号。
   - `publishedAt`: YouTube の公開日時（JST のオフセット付き ISO）。
   - `durationSeconds`: 本編の秒数。
   - `summaryEn` / `summaryJa`: 一行紹介。YouTube 説明文の一行目があればそれを使う。
3. DB に作品を1件足す（`supabase_banalist`、書き込み前にユーザーの承認を取る）。番号は既存の最大+1。

```sql
with series as (select id from public.work_series where slug = 'mv'),
w as (
  insert into public.works (series_id, sequence_number, display_code, title, released_on, status, published_at)
  select id, <番号>, '<4桁の番号>', '<日本語の曲名>', date '<YYYY-MM-DD>', 'published', timestamptz '<公開日時 +09:00>'
  from series
  returning id, display_code
)
insert into public.work_variants (work_id, variant_number, display_code, variant_type, original_storage_key,
  thumbnail_storage_key, width, height, status, sort_order, is_primary, youtube_video_id)
select id, 1, display_code || '-1', 'video',
  'https://i.ytimg.com/vi/<動画ID>/maxresdefault.jpg', 'https://i.ytimg.com/vi/<動画ID>/maxresdefault.jpg',
  1280, 720, 'ready', 0, true, '<動画ID>'
from w;
```

4. コードを公開する。元の Episode 作品のページにも MV が自動で表示される。Recommend に出すには、キュレーターのアカウントで MV を保存する。
5. 制作記録は gen-video リポジトリの `projects/whatif/<日付>_<曲>-mv/release/` にある。動画IDと公開日はそこと YouTube Studio で確認する。
