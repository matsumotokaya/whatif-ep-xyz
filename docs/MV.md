# MV (music videos)

ギャラリーのシリーズメニューの「MV」（`/works/mv`）は、YouTube チャンネル（https://www.youtube.com/@WHATIF-u3t）で公開済みのミュージックビデオを並べる。DB のシリーズではなく、`src/lib/music-videos.ts` の `MUSIC_VIDEOS` を手で管理する。

## 新しい MV を追加する

1. YouTube で**一般公開されたこと**を確認する（非公開・限定公開は載せない）。
2. `MUSIC_VIDEOS` の**先頭**に1件足す（新しい順）。
   - `youtubeId`: 11文字の動画ID（`https://youtu.be/<id>`）。ショートではなく本編。
   - `titleJa` / `titleEn`: YouTube のタイトルの曲名部分。
   - `episodeCode` / `episodeVariant`: もとにした Episode 作品。バリエーション1以外ならその番号。
   - `publishedAt`: YouTube の公開日時（JST のオフセット付き ISO）。
   - `durationSeconds`: 本編の秒数。
   - `summaryEn` / `summaryJa`: 一行紹介。YouTube 説明文の一行目があればそれを使う。
3. その Episode の作品ページにも自動で MV が表示される。
4. 制作記録は gen-video リポジトリの `projects/whatif/<日付>_<曲>-mv/release/` にある。動画IDと公開日はそこと YouTube Studio で確認する。
