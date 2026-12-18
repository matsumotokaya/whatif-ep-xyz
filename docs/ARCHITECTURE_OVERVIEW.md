# WHATIF Architecture Overview

最終更新: 2026-12-18
想定読者: 新規参画エンジニア / 現行構成を思い出したい人

## TL;DR

- WHATIF の本番正本は **`https://whatif-ep.xyz` の単一 Next.js アプリ**
- 旧 `app.whatif-ep.xyz` は **履歴互換の 301** のみを返す
- Gallery / Shop / テンプレート編集（旧IMAGINE） / account / admin / The Club はこのリポジトリに統合済み
- 統合プロジェクト自体は完了しており、履歴は `docs/archive/` を参照する

## Repository Map

| 項目 | 現在 |
|---|---|
| Repository | `github.com/matsumotokaya/whatif-ep-xyz` |
| Production URL | `https://whatif-ep.xyz` |
| Legacy URL | `https://app.whatif-ep.xyz` → `301` |
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Database | Supabase（BANALIST、**東京 ap-northeast-1**） |
| Asset delivery | Cloudflare R2（`assets.whatif-ep.xyz`、**Cloudflare のエッジでキャッシュ**） |
| Hosting | Vercel（**関数は東京 `hnd1`**。`vercel.json` の `regions`） |

## Current Surface Area

現在のアプリには次が同居している。

- Gallery: `/works/recommend`, `/works/[series]/[code]`, `/about`
- 壁紙ショップは `/shop`、商品は `/works/[series]/[code]/wallpaper`。編集への受け渡しは [gallery-entry.ts](../src/lib/gallery-entry.ts) で作品・絵柄を検証する。fromWork は戻り先と表示用で購入権限には使わない。
- Editor: `/imagine`, `/edit`, `/mydesign`, `/mypage`, `/plans`, `/success`
- Admin: `/admin/content-factory`, `/admin/cover-lab`, `/admin/storage-cleanup`
- Account / Auth: `/account`, `/auth/*`
- The Club: `/the-club`, `/auth/legacy-login`
- API routes: Stripe webhook, wallpaper checkout/download, retired original download (410), account actions,
  Ref Library (`/api/ref/designs`, `/api/ref/assets`, `/ref/{id}`, `/ref/asset/{id}`, `/api/mcp`)
- Ref Library docs page: `/imagine/about-mcp`（5言語。旧URLからは308でここへ）

## Runtime Topology

```text
Browser
  -> Vercel edge (nearest PoP, e.g. kix1)
       -> Next.js functions in hnd1 (Tokyo)        ← 2026-12-12 まで iad1 (Washington DC)
            -> Supabase in ap-northeast-1 (Tokyo)
            -> Stripe / Resend / other external services
  -> assets.whatif-ep.xyz
       -> Cloudflare edge cache (cache rule, respects origin Cache-Control)
            -> Cloudflare R2 (origin)

app.whatif-ep.xyz
  -> 301
  -> https://whatif-ep.xyz/
```

### Auth & Email Delivery（見落としやすいので明記）

Resend への送信経路は**アプリコード経由**と**Supabase Auth経由**の2つがあり、設定場所が完全に別れている。

- **アプリコード経由**（`src/lib/...` が Resend API を直接叩く）: 壁紙購入通知・アカウント通知メール。設定はこの repo の `.env.local`（`RESEND_API_KEY` / `RESEND_FROM_EMAIL`）
- **Supabase Auth経由**（GoTrue が SMTP 経由で送る。SMTPサーバーとして `smtp.resend.com` を指しているだけ）: サインアップ確認・パスワードリセット等の認証メール。アプリ側は `supabase.auth.signUp()` 等を呼ぶのみで、送信者名・件名・本文・SMTP認証情報はすべて**Supabaseダッシュボード**（`Authentication → Emails → SMTP Settings` / `→ Templates`）で管理。**この repo のコード・env varには一切現れない。**

カスタムSMTP未設定だとSupabaseのビルトインメール送信は「プロジェクトのチームメンバー宛にしか届かない」制限があるため、認証メールが届かないトラブルの調査ではまずこのダッシュボード設定を確認する。

### Ref Library（外部からの画像参照）

サイトの画像を、MCPクライアント・CLI・Remotion・動画生成AIから**URLだけで**参照させる読み取り専用の層。

- モジュールは kind ごとに1つ: `src/lib/ref/designs.ts`（`public.banners` = ユーザーの保存デザイン・service role）と
  `src/lib/ref/assets.ts`（`public.default_images` = 公式素材ライブラリ・anon クライアントでRLSに従う）。
  🔴 `src/lib/ref/common.ts` には kind 非依存の純粋関数だけを置き、**スコープを決めるもの
  （どの行を見せるか・どのSupabaseクライアントを使うか）は置かない**
- ルート: `src/app/api/ref/{designs,assets}/`（HTTP API・CORS `*`）、`src/app/ref/[id]/` と
  `src/app/ref/asset/[id]/`（恒久リンク→R2へ302）、`src/app/api/mcp/`（MCP・stateless・認証なし）、
  `src/app/imagine/about-mcp/`（ユーザー向け説明ページ）
- 🔴 designs はスコープが非対称で、**id 指定は全アカウント / 一覧・検索はオーナー範囲のみ**
  （`REF_OWNER_USER_IDS`、未設定なら admin にフォールバック）。id 自体をアクセス権として扱う設計で、
  実装漏れではない。assets はオーナーが存在しないデータなので**列挙も id 指定も公開**
- 🔴 `url` は full-res だけを指し、`width`/`height` は `url` が指す画像の実寸のみを申告する
  （寸法の誤申告は、課金される動画生成の入力にサムネイルを掴ませる）

## Premium Access Model

Premium は**3つの別々の問い**に分かれる。混ぜると事故になるので判定の入口を分けている。

| 層 | 問い | 判定 | 実装 |
|---|---|---|---|
| 機能アクセス | この機能を使わせるか | `role === 'admin' \|\| tier === 'premium'` | [access/entitlement.ts](../src/lib/access/entitlement.ts) の `hasPremiumFeatureAccess()`。サーバーは [club/access.ts](../src/lib/club/access.ts) の `canAccessClub()`、クライアントは editor の `useAuth().hasPremiumAccess` を経由する |
| 課金表示 | この人は課金しているか | `subscription_tier === 'premium'` のみ | Header の王冠、`/account`、`/plans`、editor の AuthButton バッジ |
| Stripe整合 | Stripe 上の契約はどうなっているか | Stripe API を再取得 | checkout / confirm / portal / 退会ガード / [subscription-sync.ts](../src/lib/subscription-sync.ts) |

🔴 **admin は機能アクセスだけ通す。** 課金表示と Stripe 整合に admin バイパスを入れてはいけない。
王冠を出せば課金実態と食い違い、checkout に入れれば admin 自身が決済フローをテストできなくなる。

🔴 **DB にも premium ゲートが1つある。** `club_items` の RLS `club_items_select_premium` が
`subscription_tier` を直接読む（`subscription_tier` を参照する RLS はデータベース全体でこれだけ）。
The Club の権限を変えるときは、コードと同時にこのポリシーも変える。コードだけ直すと一覧が空になる。

### 踏みやすい罠

- **`loading` と `profileLoading` は別物。** 前者はセッション解決、後者は `profiles` 行の取得。
  editor の [AuthContext](../src/components/editor/contexts/AuthContext.tsx) は profile 未取得の間
  楽観的に `tier: 'free'` を返すため、`profileLoading` を待たずに premium 判定すると**課金会員を弾く**。
  admin 判定は元から全箇所で待っていたが、premium 判定側は待っていなかった（2026-09-04 に修正）。
- **`subscription_tier` を手で `premium` にしても定着しない。** `stripe_customer_id` を持つ profile は
  `/account` を開くたびに `reconcileAccountSubscription` が Stripe を正として上書きする。
  legacy 会員が無事なのは「Stripe customer を持たない」という構造のおかげであって、除外フラグは存在しない。
  **Stripe 由来でない恒久的な特権は、`role` のように Stripe 同期の対象外の列で表現する。**
- **`banners.template.planType` は作成時点のスナップショット**であり、権限の正本ではない。
  保存済みデザインを開く経路の判定に使ってはいけない（使っていたため、解約した本人が
  自分の作品を開けなくなっていた。本番20件・2ユーザー）。
- **premium 素材そのものは保護されていない。** `default_images` / `templates` の SELECT RLS は全公開で、
  `/api/lab/assets` と `/ref/asset/{id}` は anon に開いている。現状の premium ゲートは
  「ライブラリを**開くボタン**」というUIだけであり、素材の秘匿は成立していない（既知の穴）。

## Source Of Truth

- App behavior: `src/app`, `src/components`, `src/lib`
- Data model / SQL: `supabase/`, `scripts/`
- Product direction: [PRODUCT_ROADMAP.md](./PRODUCT_ROADMAP.md)
- Operational notes: [README.md](../README.md)
- External design references (Ref Library): [REF_LIBRARY.md](./REF_LIBRARY.md)

## Editor Client State And Preview Saves

- `/edit`, `/mydesign`, `/mydesign/factory`, `/admin/*`, `/imagine`, and the
  account islands use one browser-side React Query client for the active auth
  scope. Switching users clears and replaces that client; server prerenders
  always receive a request-local client.
- Editor mutations therefore invalidate the same banner and production-project
  caches that the list screens read. Do not introduce a route-local QueryClient
  for these islands without an explicit cross-client invalidation mechanism.
- Canonical banner saves atomically increase `document_revision` and mark the
  derived preview `pending` while retaining the last ready asset keys.
- A preview save generates a thumbnail and full-resolution JPEG from the same
  canvas snapshot and uploads both immutable R2 objects in parallel. Their keys
  include the document revision. `finalize_banner_preview` commits them only if
  that revision is still current; stale completions are deleted.
- Content Factory draft creation uses cover-style source placement (the canvas
  is filled with no empty bands), then renders each new Portrait / Landscape /
  Feed draft in the browser without opening `/edit`. Those initial thumbnail
  and full-resolution JPEGs use the same revision-safe save path, so an
  unchanged draft is Publish-ready while the final Publish action remains an
  explicit operator decision.
- `preview_revision`, `preview_status`, `preview_error`, and request/completion
  timestamps are persisted. List screens show the previous image with an
  updating/failed badge instead of collapsing those states into “no thumbnail”.
- Save telemetry contains a correlated ID, stage timings, revision, element
  count, and encoded payload sizes. It never includes base64 image contents or
  a user ID. See [ADR 0001](./adr/0001-revisioned-banner-previews.md).
- R2 PUT requests have a finite timeout. Mutation settlement always revalidates
  banner and factory queries so a partial external failure cannot remain hidden
  behind the five-minute list cache.

### Editor image loading

- Original image resolution and the entrance animation are preserved. A separate
  DOM status overlay reports each visible image as loading or failed (with retry),
  including images added after startup and those still loading after the five-second
  entrance fallback. Feedback is excluded from canvas exports and localized in five languages.
- `editorImageResource` shares the request and decoded bitmap for each resolved URL
  between canvas layers and feedback. Ready means decoding completed. The final
  subscriber leaving releases the resource; no unbounded decoded-image cache is retained.
- Canvas and loading overlays share `canvasGeometry.BLEED`; keep their coordinate
  systems aligned. Image requests start while the lazy canvas module is loading.
- Library thumbnails retain lazy loading and display loading/error/retry states.
  Library metadata failures are distinct from empty results. Auth/profile state comes
  from the shared context, and obsolete page/tab requests are aborted and ignored.
- Regression coverage: `editorImageResource.test.ts` and
  `tests/e2e/editor-image-feedback.spec.ts` (delayed image, failure, retry, mobile/desktop).

#### Image visibility investigation (2026-10-18)

- EPISODE 0457's default editing template (`7234a064-7da6-41f1-b18e-16ac313c2a03`)
  contains two images and two text objects. Its character PNG is 1500×2579,
  3,264,013 bytes; the background JPEG is 1856×2464, 716,064 bytes.
- Direct HTTP GET measurements from this Mac: character CDN MISS 0.69s,
  subsequent HIT 0.31s; background HIT 0.14s. All returned 200, and the
  requests with the production Origin returned `Access-Control-Allow-Origin: *`.
  These measure transfers, not browser startup or decoding. They do not rule
  out intermittent network problems. The production editor rendered both
  images without reload during this observation.
- The reported failure has bounding boxes but no image-loading feedback.
  Under the current resource implementation, that points toward the canvas
  state after decoding rather than a request still in flight.
- A separate deterministic defect was reproduced: the entrance animation's
  wall-clock completion timer can run before Konva advances its frames.
  `Tween.destroy()` stops at the current opacity/position. Cancellation before
  a staggered tween starts has the same problem. The local fix restores every
  affected node on completion/cancellation, including pending tweens.
  `useEntranceAnimation.test.ts` covers stalled frames and interrupted/restarted
  animation; both tests failed against the previous implementation.
- Production resolution is **not yet verified**; this fix has not been deployed
  as part of the investigation. Image transfer/decode timeout handling remains
  a separate gap: a pending resource has no deadline and retry is error-only.

### Structural performance audit (2026-10-18, image quality unchanged)

The scope is the site-wide wait before images become visible, not just the
missing-character defect. Concrete improvement targets in the current code:

1. `WorkCard` and `EpisodeDetailImage` initially render their images at opacity
   zero. Even an already downloaded image waits for hydration/ref/onLoad state
   before becoming visible. Decouple basic image visibility from JavaScript;
   retain failure handling without hiding successfully downloaded SSR images.
2. Work detail waits for `getWorkBySeriesAndCode`, then waits again for series,
   adjacent-work and wallpaper-pack data before returning its main image.
   `enrichWorks` also requests series-wide production-image maps even for one
   work, and fetches all tag definitions. Narrow detail reads and stream
   secondary panels independently. The existing data cache mitigates repeat
   reads but does not remove cold-path dependencies.
3. Template opening waits for auth/profile, fetches the template, validates the
   user again inside `createFromTemplate`, inserts/returns the banner, awaits
   collection invalidation, navigates, then fetches the same banner again via
   `useBanner`. Seed the detail cache from the insert response and move
   nonessential list refresh off the navigation path. Keep authorization/RLS.
   Invalidation blocks on refetch only when corresponding queries are active.
4. Editor data fetching starts inside a client-only dynamically loaded app;
   Canvas is another lazy boundary. Unopened modals and mobile editing panels
   are statically imported by BannerEditor, and all five translation languages
   are imported at startup. Start document fetching independently of tool UI
   loading; defer optional tools. Bundle costs still need measurement.
5. Work cards disable route prefetch entirely. Consider bounded hover/focus
   prefetch for intended destinations, rather than eager prefetch of all works.

Read-only, anonymous production HTTP probes from this Mac (two sequential
requests per URL; **not** a controlled cold-browser experiment):

| Route | Response headers, seconds | Complete HTML, seconds | Vercel page cache |
| --- | --- | --- | --- |
| `/works/episode` | 2.114 / 0.445 | 2.312 / 0.469 | MISS / MISS |
| `/works/episode/0457` | 0.398 / 0.398 | 0.469 / 0.564 | MISS / MISS |
| `/edit` | 0.169 / 0.201 | 0.170 / 0.203 | HIT / HIT |

Gallery responses were private/no-store; this is distinct from the existing
`unstable_cache` data caches. The first listing response demonstrates waiting
before image transfer, but does not identify DB time versus server startup or
network overhead. Editor HTML contains no design images, so its fast HTTP
response does not establish a fast editor startup.

Already addressed: paginated gallery reads, parallel list metadata retrieval,
nonblocking saved/purchased state, shared auth and browser Supabase client.
Do not claim duplicate auth providers or unbounded gallery list reads as causes.
Existing gallery tests allow a 3-second API response and wait for hydration;
they do not enforce a first-visible-image latency budget. Follow-up local changes remove hydration-dependent image hiding and gallery
entrance delays, eagerly request the first five cards, seed the newly created
banner detail cache, and stop awaiting list refresh before navigation. These
changes are not deployed; actual speedups remain unmeasured. The full staged
UX checklist is in `UX_BILLING_FIX_LIST.md`.

### Preview reliability phases

この Phase 番号は**バナープレビュー信頼性改善だけ**を指す。プロダクト全体の
`PRODUCT_ROADMAP.md` や壁紙パイプラインの Phase 番号とは別系統である。

| Phase | 状態 | スコープ |
|---|---|---|
| 0 | 完了 | 構造化保存テレメトリ、timeout、失敗状態、一覧再検証 |
| 1 | 完了 | document/preview revision、immutable key、stale finalize拒否、DB migration |
| 1 rollout cleanup | デプロイ後 | 本番revision経路を観測後、旧DB限定fallbackを別変更で削除 |
| 2 | 未着手 | 保存からpreview生成を分離し、永続job・retry・lease・監視を導入 |
| 3 | 未着手 | browser Canvasをserver/workerへ移し、Production出力も正本から直接生成 |

Phase 0/1 の適用・検証実績と後続フェーズの完了条件は
[ADR 0001](./adr/0001-revisioned-banner-previews.md) を正本とする。

## Performance: function region and edge caching (2026-12-12)

ギャラリーの次ページ（無限スクロール）がキャッシュなしで **1.1〜4.8秒**かかり、
「もう終わり」に見えて離脱される問題の調査と対策。これまでの改善で最も効果が大きかった。

### 原因（実測）

| 計測 | 値 |
|---|---|
| カード API 全体（`/api/works/[series]/cards`、CDN MISS） | 1.1〜4.8 秒 |
| うちサーバー内のデータ取得（`Server-Timing: gallery-data`） | 0.5〜1.0 秒 |
| うち DB での実行（`EXPLAIN ANALYZE get_gallery_work_cards_page`） | **0.02 秒** |
| R2 画像 1 枚（約70KB、`cf-cache-status: DYNAMIC`） | 0.15〜0.35 秒 |

- **Vercel の関数が米国東部 `iad1`（Vercel の既定値）で動き、DB は東京**だった。1ページで DB へ
  3回続けて往復する（RPC → 変種 → feed 画像マップ）ので、太平洋往復が積み上がっていた。
  プロジェクト作成以来ずっと既定値のままで、誰も気づいていなかった。
- 次ページの取得開始が下端の 600px 手前と遅く、普通のスクロールで追いついていた。
- R2 のオブジェクトは `Cache-Control: public, max-age=31536000, immutable` を持つのに、
  ゾーンにキャッシュルールが無く、毎回 R2 本体へ取りに行っていた。

### 対策

| 対策 | 場所 | 結果（本番） |
|---|---|---|
| 関数を東京へ | `vercel.json` の `"regions": ["hnd1"]`（プロジェクト設定の既定値も `hnd1`） | データ取得 0.5〜1.0秒 → **0.07〜0.21秒** |
| 先読みを早める | `src/components/WorkGallery.tsx`（`rootMargin: "0px 0px 250% 0px"`。届いた時点で終端が近ければ続けて次も取る） | 高速スクロールでも終端に追いつかない（デスクトップ・スマホで確認） |
| 読み込み中の表示 | 同上 + `globals.css` の `.gallery-skeleton`（続きがある間はカード形の仮枠を1列） | 「終わった」と誤解されない |
| 画像をエッジでキャッシュ | Cloudflare ゾーン `whatif-ep.xyz` のキャッシュルール（`docs/AGENT_TOOLING.md` の Cloudflare 節） | 画像 0.15〜0.35秒 → **0.08〜0.14秒**（`HIT`） |

### 守ること

- **関数は DB の隣に置く。** `vercel.json` の `regions` を消したり別リージョンにしたりしない。
  DB を移す場合は関数も一緒に移す。確認は応答ヘッダー `x-vercel-id: <edge>::<関数リージョン>::…`
  の2つ目（`hnd1` であること）。
- 海外の閲覧者も遅くはならない（太平洋の往復が DB 往復3回分から、閲覧者⇔関数の1回分に減る）。
  画像・キャッシュ済みページは各地のエッジから返る。中国本土は回線規制のため別問題で、
  YouTube（MV）も再生できない。
- R2 に置くファイルは、内容を変えるならキーを変える（`immutable` で1年キャッシュされる）。
  既存のアップロード処理（`scripts/motion.mjs`・`scripts/still.mjs`・バナープレビューの revision キー）は
  この前提で書かれている。

### 同時期に入った体感改善

- **一覧と詳細の行き来**（2026-12-12）: 一覧は読み込んだカード・絞り込み・スクロール位置を
  `src/lib/gallery-return.ts` で保存し、ブラウザバックと詳細ページの「一覧へ」ボタン
  （`src/components/BackToListButton.tsx`）で元の位置に戻る。メニュー・リンク・再読み込みで
  来たときは先頭から。戻り判定は Navigation API の `navigate`（traverse）と `popstate` の両方
  （ルーターが `popstate` より前に描画するため）。
- **詳細のカルーセル**: 自分で書き換えた `?variant=` の再描画結果を外部ナビゲーションと
  取り違えて巻き戻る不具合を修正（`src/components/WorkDetailCarousel.tsx`）。

## Historical Note

このリポジトリは過去に Gallery と IMAGINE の統合プロジェクトを含んでいたが、その移行は完了済み。

履歴を参照したい場合のみ、以下を見る:

- [archive/CUTOVER_MILESTONES.md](./archive/CUTOVER_MILESTONES.md)
- [archive/NEXT_SESSION_HANDOFF.md](./archive/NEXT_SESSION_HANDOFF.md)
- [archive/CONSOLIDATION_PLAN.md](./archive/CONSOLIDATION_PLAN.md)
- [archive/EDITOR_INTEGRATION_POC.md](./archive/EDITOR_INTEGRATION_POC.md)
