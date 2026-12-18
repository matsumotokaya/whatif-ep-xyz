import Shop from "./Shop";
import { getCatalog } from "@/lib/shop";
export const metadata = {
  title: "Shop",
  description: "Shop WHATIF wallpaper packs for US$1 each and browse past T-shirts and sweatshirts.",
  alternates: { canonical: "/shop" },
};
export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters = Object.fromEntries(
    Object.entries(params).flatMap(([k, v]) =>
      typeof v === "string" ? [[k, v.slice(0, 80)]] : [],
    ),
  );
  const apparelOnly = filters.category === "apparel" && filters.saved !== "1" && !filters.tag;
  const items = apparelOnly ? [] : await getCatalog("episode");
  return <Shop items={items} filters={filters} />;
}
