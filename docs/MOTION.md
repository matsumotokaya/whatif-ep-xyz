# Motion（ショート動画）の登録

この文書が答える問い: 過去のリール動画をギャラリーに載せる手順 / 音楽はどうするか / 動画はどこに保存されるか

- シリーズ `motion`（`/works/motion`）。2026-11-14 に作品0件だった `reel` を改名して作成。
- 登録は `npm run motion -- add <動画ファイル> [--title "..."] [--released YYYY-MM-DD] [--poster-at 秒] [--keep-audio] [--draft] [--dry-run]`（`scripts/motion.mjs`、認証情報は `.env.r2backfill.local`）。
  - 音声は既定で削除する（楽曲の権利）。ユーザーが「音声アリ」と指定した動画だけ `--keep-audio`。詳細用の動画に音声を残し `video_has_audio = true`、詳細画面は無音で自動再生して音声オンボタンを出す。
  - 詳細用 1080px（crf 23）と、カード用 540px（crf 30、常に無音・先頭10秒・30fps以下）の H.264 と、ポスター WebP を作り、R2 `whatif-assets` の `works/motion/<番号>/1/` に上げる。
  - ポスターは12コマから最も描き込みの多いコマを自動選択。合わなければ `--poster-at`。
  - 同じ元ファイル（SHA-256）は二重登録しない。番号は連番で自動採番、タイトル既定は `MOTION <番号>`、公開日の既定は元ファイルの更新日。
  - まず `--dry-run` で変換結果を確認してから本登録する。本番 DB に直接登録されるので、公開状態で登録するとすぐ本番に出る（キャッシュで最大5分〜1時間遅れる）。
- DB: `work_variants.variant_type = 'video'`、`video_storage_key`（詳細用）/ `video_preview_storage_key`（カード用）/ `video_has_audio`。`width` / `height` はギャラリーのカードの縦横比（タイル状の並び）に使う。ポスターは `original_storage_key` / `thumbnail_storage_key` に入れるので、画像しか扱わない処理（OG画像・Ref Library）もそのまま動く。
- 対象ファイルはユーザーが指定する（`/Volumes/ESD-EH/whatif/_reels` には素材・途中書き出しも混在）。

## 並び順と番号

ギャラリーの並びは番号（`sequence_number`）順で、公開日（`released_on`）は並びに使われない。2026-12-14 に既存17本を公開日の古い順に振り直した（`display_code`・`sequence_number`・タイトル `MOTION 000X`・`work_variants.display_code` を変更。R2 のキーは旧番号のフォルダのまま）。**新しく足す動画が既存より古い公開日なら、同じ方法で振り直す**（番号の退避→振り直しの SQL を1トランザクションで。一意制約 `(series_id, sequence_number)` `(series_id, display_code)` があるため一旦 `+1000` / `tmp-` に退避する）。

## 登録済み（元ファイルは 0001–0017 が `/Volumes/ESD-EH/whatif/_reels/` 以下）

| 番号 | 公開日 | 元ファイル | 音声 | 旧番号 |
|---|---|---|---|---|
| 0001 | 2023-08-18 | `7days/My project-1_4.mp4` | 削除 | 0003 |
| 0002 | 2023-10-25 | `City-intro-773579/Aftereffects/City Intro (変換済み)_AME/コンポ 1_3.mp4` | 削除 | 0005 |
| 0003 | 2023-12-24 | `parapara-manga_003/004.mp4` | あり | 0011 |
| 0004 | 2024-02-21 | `parapara-manga_004/exp_anime_002_AME/コンポ 1_15.mp4` | 削除 | 0001 |
| 0005 | 2024-03-17 | `descending_001/ae_002_AME/004_1_10.mp4` | あり | 0007 |
| 0006 | 2024-04-14 | `tornado/002_AME/コンポ 1_5.mp4` | 削除 | 0017 |
| 0007 | 2024-05-27 | `train/train_001_3.mp4` | あり | 0012 |
| 0008 | 2024-06-13 | `train2/002.mp4` | あり | 0013 |
| 0009 | 2024-06-17 | `luma_001/_result/RPReplay_Final1717994817.mp4` | あり | 0009 |
| 0010 | 2024-06-20 | `luma_002/_result/RPReplay_Final1717994817_2.mp4` | あり | 0010 |
| 0011 | 2024-08-17 | `luma_008_whatif/001.mp4` | 削除 | 0016 |
| 0012 | 2024-10-07 | `angel_002/003_AME/001.mp4` | 削除 | 0004 |
| 0013 | 2024-11-04 | `luma_AESPA/wip_001_AME/2.mp4` | 削除 | 0002 |
| 0014 | 2025-01-01 | `DMM-Voice/all_1.mp4` | あり | 0006 |
| 0015 | 2025-01-03 | `JB/jb_001_AME/ScreenRecording_01-01-2025 18-13-16_1_6.mp4` | あり | 0008 |
| 0016 | 2025-01-26 | `dance_kling_001/Toy-Whatif_001_AME/001_1.mp4` | 削除 | 0015 |
| 0017 | 2025-02-24 | `Kungfu/kung-fu_001_AME/kling_kung-fu_001_3.mp4` | あり | 0014 |
| 0018 | 2026-09-12 | `~/projects/gen-video/projects/photo-anime/takes/2026-09-12_0105_reel-v2.mp4`（タイトル「Halfway to heaven😇」、同じ6カットの静止画は Experiment 0020） | あり（環境音のみ） | — |
