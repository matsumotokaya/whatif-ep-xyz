import type { Metadata } from "next";
import { Suspense } from "react";
import { ImagineTemplatesClientOnly } from "@/components/editor/ImagineTemplatesClientOnly";

export const metadata: Metadata = {
  title: "Design Templates for Wallpapers & Thumbnails",
  description:
    "Start from an anime-style illustration, add your own text and shapes, and export wallpapers, thumbnails and headers.",
  alternates: { canonical: "/imagine" },
};

export default function ImagineEntryPage() {
  return (
    <Suspense fallback={null}>
      <ImagineTemplatesClientOnly />
    </Suspense>
  );
}
