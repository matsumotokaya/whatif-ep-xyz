# WHATIF テンプレート紹介動画

現行の英語版と日本語版には旧名称IMAGINEが映る。次回はWHATIFの画面で「テンプレート」「編集」と案内する。作品を選び、ゲストで文字を加えて動かし、PNGを保存するまでを約1分で示す。下書きはブラウザに1件、ログイン後は複数のデザインを保存できる。編集したPNGと1ドルの壁紙パックを混同させない。

## 掲載と差し替え

- [テンプレート一覧](https://whatif-ep.xyz/imagine) と [スマホ壁紙テンプレート](https://whatif-ep.xyz/imagine/phone)
- 掲載先は `/about#imagine`。動画がないときは編集画面の作例を表示します。
- 2026-12-17 に英語版（メイン）と日本語版（JP）を掲載。表示言語が日本語なら JP、それ以外は英語版を出す。URL は `src/lib/imagine-guide.ts`（R2 `whatif-assets` の `guides/imagine/imagine-guide-<en|ja>-v3.mp4` と同名の `.jpg` ポスター）。環境変数 `IMAGINE_GUIDE_VIDEO_URL` / `IMAGINE_GUIDE_CAPTIONS_URL` は廃止した。
- 掲載場所は2つ: `/about#imagine` の埋め込みと、ハンバーガーメニュー（ギャラリー側・編集側の両方）のバナー `src/components/ImagineGuideBanner.tsx`。バナーを押すと全画面のモーダルで再生する。
- 字幕は映像に焼き込み（ナレーションなし）なので WebVTT は使わない。
- 差し替えるときは **新しいファイル名**でアップロードしてキーを書き換える（配信は immutable キャッシュ）。英語版と日本語版は同時に差し替える。
- 制作記録・収録スクリプト・再書き出し手順は gen-video の `projects/whatif/2026-12-17_imagine-about-video/README.md`。現行版の構成（無料の流れの後に Premium ライブラリの場面を追加、締めは FREE と PREMIUM の完成例）。
- 差し替え後、スマホとPCで再生・一時停止・字幕・全画面・終了後のテンプレートへの移動を確認します。自動再生はありません。
