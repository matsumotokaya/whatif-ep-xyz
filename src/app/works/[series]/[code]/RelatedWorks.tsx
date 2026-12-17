import { RelatedWorksGrid } from "@/components/RelatedWorksGrid";
import { getRelatedWorks } from "@/lib/works";
import type { Work } from "@/lib/types";

// Streams in below the actions, like NearbyWallpapers: the series list it
// reads is cached, but keep it off the critical path anyway.
export async function RelatedWorks({
  work,
  exclude,
  count = 9,
}: {
  work: Pick<Work, "id" | "seriesSlug" | "sequenceNumber" | "tags">;
  exclude: string[];
  count?: number;
}) {
  const items = await getRelatedWorks(work, exclude, count);
  return <RelatedWorksGrid items={items} />;
}
