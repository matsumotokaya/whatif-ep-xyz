import Shop from "./Shop";
import { getCatalog } from "@/lib/shop";
export const metadata = {
  title: "Wallpaper Shop | WHATIF",
  description: "Shop WHATIF digital wallpaper packs for US$1 each.",
  alternates: { canonical: "/shop" },
};
export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const items = await getCatalog("episode");
  const params = await searchParams;
  const filters = Object.fromEntries(
    Object.entries(params).flatMap(([k, v]) =>
      typeof v === "string" ? [[k, v.slice(0, 80)]] : [],
    ),
  );
  return <Shop items={items} filters={filters} />;
}
