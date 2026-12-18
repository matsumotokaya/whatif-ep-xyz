# WHATIF ドキュメント

2026年12月18日更新。販売方針は [PRODUCT_ROADMAP](PRODUCT_ROADMAP.md) を起点にする。最初の目標は自社サイトの1ドル壁紙の実売と受け取り。実装と公開後の検証を区別する。

## 販売とプロダクト

- [販売状況の早見表](wallpaper-sales.html) — ローカルで開くHTML。現行画面と次の検証項目。
- [壁紙ショップ](wallpaper-shop.md) — S01〜S05、購入イベント、STORESとの比較。
- [ブランド、編集、計測](whatif-brand.md) — W01〜W07a、Google One Tap、言語、流入の除外、追加素材の候補。
- [画面・決済の確認表](UX_BILLING_FIX_LIST.md) — 未確認項目と受け入れ条件。
- [テンプレート紹介動画](IMAGINE_ABOUT_VIDEO.md) — Aboutとメニューの掲載先、旧名称の差し替え。

## 実装と運用

- [開発手順](../README.md)・[アーキテクチャと権限](ARCHITECTURE_OVERVIEW.md)・[外部サービスの接続先と公開手順](AGENT_TOOLING.md)
- 決済変更前に [再構築計画の進捗](BILLING_REBUILD_PLAN.md#6-進捗サマリ) と [運用手順](BILLING_RUNBOOK.md) を確認する。販売UIの進捗とは別に管理する。
- [壁紙素材の準備と登録](WALLPAPER_CLI.md)・[制作管理の引き継ぎ](FACTORY_ORDER_HANDOFF.md)・[プレビュー設計](adr/0001-revisioned-banner-previews.md)
- [おすすめ](RECOMMEND.md)・[非表示作品](HIDDEN_WORKS.md)・[Experiment](EXPERIMENT.md)・[Motion](MOTION.md)・[MV](MV.md)
- [Ref Library](REF_LIBRARY.md)・[デザインCLI](DESIGN_CLI.md)・[MCP利用側の記録](MCP_CONSUMER_FEEDBACK.md)・[LAB](LAB.md)

## 整理のルール

現在の仕様は既存文書を更新する。SQL・スクリプトは実行ファイルを正本とする。独立した手順や設計判断を除き、同じ内容の進捗表を増やさない。完了済みの設計と移行資料は [archive](archive/README.md) に移し、冒頭に ARCHIVED と現行資料へのリンクを置く。参照のない重複説明は、結論を現行資料に反映し、復旧・監査に必要な情報を残して削除する。
