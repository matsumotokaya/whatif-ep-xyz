# WHATIF 外部サービス接続ガイド

最終確認: 2026-12-13

この文書はClaude CodeとCodexで共有する、WHATIFの外部サービス**接続先**の正本とする。
MCP の一般的な使い方（接続確認・フォールバック禁止・書き込み可否と承認）は `~/playbooks/mcp-servers.md` が正本で、ここには複製しない。
接続先や開始時チェックは共有するが、ClaudeとCodexは別のOAuthクライアントなので、
MCP／プラグインのOAuth認証情報そのものは各クライアントで一度ずつ承認する。

## 接続の3層

1. **MCP／プラグイン**: クライアントごとにインストール・OAuth承認状態を持つ。
2. **CLI**: 同じMacの設定をClaudeとCodexから共有できる。
3. **プロジェクト設定**: 接続先、ID、検証手順を本書と各エージェント設定で共有する。

## Supabase

- 対象: BANALIST
- Project ref: `rgqduwojvylkulhyodqg`
- URL: `https://rgqduwojvylkulhyodqg.supabase.co`
- MCP名: `supabase_banalist`
- 共有ランチャー: `/Users/kaya.matsumoto/.codex/bin/start-supabase-mcp-banalist.sh`
- プロジェクト共通設定: `/Users/kaya.matsumoto/projects/whatif/.mcp.json`

Codexでは有効化・接続確認済み。Claudeでは同じ共有ランチャーが登録済みだが、初回利用時に
ローカルMCP実行の承認が必要になる場合がある。

接続確認と書き込み可否は `~/playbooks/mcp-servers.md` の Supabase 節に従う。

## Vercel

### 通常のリリース（2026-11-14ユーザー指定）

`origin/main` へのpushでVercelの自動デプロイが走る。通常のコード修正のリリースにVercel MCP接続は不要。ユーザーがリリースを指示した場合は、関連チェックとリモートmainとの差分を確認し、対象変更をcommitしてmainへpushする。Vercelの設定変更・デプロイ状況の調査など、サービス自体を操作するときは下記の接続確認を行う。push成功と本番デプロイ完了は区別して報告する。作品のPublishはコードのリリースとは別操作。

- Team: `kaya-matsumotos-projects`
- Team ID: `team_kV7X8asP6ThcbNj4UTaWNIz9`
- Project: `whatif-ep-xyz`
- Project ID: `prj_66h8Sg7hAbcFQbR1ht6rSI85b41I`

CodexのVercelプラグインは2026-08-08にインストール・接続確認済み。`list_teams` と
`list_projects` で上記プロジェクトを取得できた。Claudeの `https://mcp.vercel.com` は
2026-12-12にOAuth接続済み（プロジェクト設定の変更・再デプロイに使用）。

### 関数の実行リージョン（2026-12-12 変更）

- 関数は**東京 `hnd1`**。`vercel.json` の `"regions": ["hnd1"]` と、プロジェクト設定の既定値
  （`resourceConfig.functionDefaultRegions = ["hnd1"]`）の両方で指定している。DB（Supabase）が東京のため。
- 確認: 本番の API に1回アクセスし、応答ヘッダー `x-vercel-id` の2つ目が `hnd1` であること
  （例 `kix1::hnd1::…`。1つ目は受け付けた CDN 拠点）。
- 経緯と計測は `docs/ARCHITECTURE_OVERVIEW.md` の「Performance: function region and edge caching」。
  チーム内の他プロジェクトも同日に東京へ揃えた（`~/playbooks/vercel.md`）。

セッション開始時は、Vercelツールが存在すればプロジェクト取得で接続確認する。ツールが
存在しなければ `/plugins` でVercelプラグインの状態を確認する。一度接続した後は、通常は
毎セッション再インストールせず、失効・解除・ツール未読込時だけ再認証する。

## Cloudflare

- ゾーン: `whatif-ep.xyz`（Zone ID `7b1ac9c831a58cd22708477645a44a06`、Free プラン）。DNS は Cloudflare、レジストラはお名前.com
- `assets.whatif-ep.xyz` は R2 のカスタムドメイン（CNAME `public.r2.dev`、プロキシ有効）
- **キャッシュルール**（2026-12-12 追加、Cache Rules フェーズ `http_request_cache_settings`）:
  `http.host eq "assets.whatif-ep.xyz"` → キャッシュ対象、Edge TTL・Browser TTL とも「オリジンに従う」。
  R2 のオブジェクトは `public, max-age=31536000, immutable` を持つので、実質1年キャッシュ。
  内容を差し替えるときはキーを変える（同じキーの上書きはエッジに古い版が残る）
- レスポンスヘッダー変換ルール `assets-cors-always-on`（同ホストに CORS を付与。エディタが画像を
  キャンバスに読むのに必要）。キャッシュルールを触るときもこれは残す
- 確認: `curl -sI https://assets.whatif-ep.xyz/<key>` で `cf-cache-status: HIT`
- 操作: Claude の Cloudflare MCP（2026-12-12 接続済み）の `execute` で Rulesets API を呼ぶ

## Stripe

- Claude: Stripe MCP `https://mcp.stripe.com` を2026-08-08にOAuth接続済み。
  ただし**接続先はSandboxアカウント** `acct_1SgTTtLhSi3I8k5l`（`WHATIF サンドボックス`）。
- Codex: プラグインカタログの紐付け不整合を回避し、Stripe公式MCP
  `https://mcp.stripe.com` をグローバル設定へ直接登録済み。2026-08-08にOAuthログイン成功。
- CLI: `/opt/homebrew/bin/stripe` がインストール済み。`config.toml` に `test_mode_api_key` のみで
  **live キーは未設定**。CLIからも本番は読めない。

### 本番（Live）を読むには

Stripe の新しい Sandbox は**本番とは別の `acct_`** として扱われるため、Sandbox接続の
MCPからは live を横断できない。またドキュメント上、**MCPアクセスの許可は Sandbox と
Live で別々に管理される**（[docs.stripe.com/mcp](https://docs.stripe.com/mcp) "Manage MCP access"）。
OAuth同意画面にSandboxしか出てこない場合、原因はLive側でMCPアクセスが未有効なこと。

手順:

1. ダッシュボードの環境切替を **Sandbox → 本番(Live mode)** にする（ここを忘れると何度やっても出ない）
2. その状態で <https://dashboard.stripe.com/settings/mcp> を開き、MCPアクセスを有効化
   （**Administrator権限が必要**）
3. Claude側でStripe MCPを再接続し、同意画面に本番アカウントが出ることを確認

代替手段（OAuthが使えない場合）: Live の**制限付きAPIキー** `rk_live_...` を
`Authorization: Bearer` で渡す方式が公式にサポートされている。読み取り専用調査なら
`Webhook Endpoints: Read` / `Subscriptions: Read` / `Customers: Read` の3つで足りる。
書き込み権限は付与しない。

Stripe CLIの存在と、Codex／ClaudeのStripe MCPインストールは別物である。MCPを追加した時点で
開始済みのCodexセッションにはツール一覧が再読込されないため、新しいセッションでStripeツールが
表示されることを確認する。再表示されるプラグインインストール画面は使用せず、直接登録した
`stripe` MCPを使う。本番を読む場合は、Sandboxではなく対象の本番アカウント・モードであることも
最初に検証する。

## セッション開始チェック

決済・デプロイ・DBを扱うセッションでは、作業前に以下を確認する。

1. Supabase: `supabase_banalist` が存在し、project URLが完全一致する。
2. Vercel: Vercelツールが存在し、TeamとProject IDが一致する。
3. Stripe: Stripeツールが存在し、対象アカウントとtest/liveモードが一致する。
4. 使えない接続がある場合の扱いは `~/AGENTS.md` / `~/playbooks/mcp-servers.md` に従う（CLIへ黙って切り替えない）。

## Google One Tap（2026年12月18日）

Google Auth Platform のプロジェクト banalist、BANALIST Web Client は従来のGoogleログインと共通。One Tap用の承認済みJavaScript生成元は https://whatif-ep.xyz のみを追加した。Supabaseの既存コールバックは維持する。公開クライアントIDは [google-one-tap.ts](../src/lib/google-one-tap.ts) を参照。クライアントシークレットをブラウザへ渡さない。

[GoogleOneTap.tsx](../src/components/GoogleOneTap.tsx) からGoogleへ毎回異なるnonceのSHA-256、Supabaseへ元のnonceとIDトークンを送る。認証データはログや解析に残さない。問題時はHeaderのOne Tap呼び出しだけを外して従来のOAuth経路を残せる。ローカルでは表示しない。テストは tests/e2e/one-tap.spec.ts で外部認証を置き換える。
