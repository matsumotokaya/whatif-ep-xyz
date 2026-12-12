import type { Metadata } from "next";
import { Suspense } from "react";
import { ImaginePublicPagesApp } from "@/components/editor/ImaginePublicPagesApp";

export const metadata: Metadata = {
  title: "About IMAGINE — A Simple Browser Design Tool",
  description:
    "What IMAGINE is: a simple browser editor that turns WHATIF illustrations into wallpapers, social headers, icons and thumbnails you finish yourself.",
  alternates: { canonical: "/imagine/about" },
};

export default function ImagineAboutPage() {
  return (
    <Suspense fallback={null}>
      <ImaginePublicPagesApp page="about" />
    </Suspense>
  );
}
