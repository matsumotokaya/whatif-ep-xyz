import type { Metadata } from "next";
import { Suspense } from "react";
import { ImagineTemplatesClientOnly } from "@/components/editor/ImagineTemplatesClientOnly";

export const metadata: Metadata = {
  title: "IMAGINE — Online Design Tool for Wallpapers & Thumbnails",
  description:
    "IMAGINE is WHATIF's browser design tool. Start from an anime-style illustration, add your own text and shapes, and export wallpapers, thumbnails and headers.",
  alternates: { canonical: "/imagine" },
};

export default function ImagineEntryPage() {
  return (
    <Suspense fallback={null}>
      <ImagineTemplatesClientOnly />
    </Suspense>
  );
}
