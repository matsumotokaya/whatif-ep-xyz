# 作品の非表示（status = hidden）

この文書が答える問い: 公開済みの作品をサイトから消すには / 欠番と非表示の違い / 戻すには

- `works.status = 'hidden'` は、**作品も画像も記録も残したまま**サイトから外した状態。番号そのものが無い**欠番**（`works` に行が無い番号）とは別物として区別できる（2026-12-14 ユーザー決定）。
- サイトは `status = 'published'` の作品しか出さない（一覧・件数・タグ・詳細ページ・前後リンク・sitemap・Recommend・近くの壁紙）。非表示の作品の詳細 URL は 404。
- Content Factory で公開し直しても、エピソード編集画面で保存しても、**非表示は公開に戻らない**（`src/components/editor/utils/gallerySync.ts`、`src/lib/admin/work-sync.ts`）。戻すのは下の SQL だけ。
- 反映: データのキャッシュとカード API の CDN キャッシュのため、最大1時間ほど残ることがある。

## 非表示にする / 戻す（`supabase_banalist`、実行前にユーザーの承認を取る）

```sql
-- 非表示にする（シリーズと番号を指定）
update public.works w set status = 'hidden', updated_at = now()
from public.work_series s
where s.id = w.series_id and s.slug = 'episode' and w.display_code in ('0349');

-- 公開に戻す
update public.works w set status = 'published', updated_at = now()
from public.work_series s
where s.id = w.series_id and s.slug = 'episode' and w.display_code in ('0349');
```

## 非表示と欠番の一覧

```sql
-- 非表示
select s.slug, w.display_code, w.updated_at::date
from public.works w join public.work_series s on s.id = w.series_id
where w.status = 'hidden' order by 1, 2;

-- 欠番（Episode で、番号の行が無いもの）
select g as missing
from generate_series(1, (select max(sequence_number) from public.works w
  join public.work_series s on s.id = w.series_id where s.slug = 'episode')) g
where g not in (select sequence_number from public.works w
  join public.work_series s on s.id = w.series_id where s.slug = 'episode');
```

## 記録

| 日付 | シリーズ | 番号 | 理由 |
|---|---|---|---|
| 2026-12-14 | episode | 0281, 0298, 0299, 0349, 0361, 0364 | ブランディング上の判断（ユーザー指定） |
| 2026-12-14 | episode | 0072, 0241, 0368, 0454, 0462 | 同上。0454・0462 は壁紙パックと IMAGINE テンプレートの販売ページも非表示になった（購入者なし） |

欠番は 2026-12-14 時点で Episode の 0395 のみ。
