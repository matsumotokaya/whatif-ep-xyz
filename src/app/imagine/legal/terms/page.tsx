import type { Metadata } from "next";
import { Suspense } from "react";
import { ImaginePublicPagesApp } from "@/components/editor/ImaginePublicPagesApp";

export const metadata: Metadata = {
  title: "WHATIF Terms of Service",
  description: "WHATIF terms of service.",
  alternates: { canonical: "/imagine/legal/terms" },
};

export default function ImagineTermsPage() {
  return (
    <Suspense fallback={null}>
      <ImaginePublicPagesApp page="terms" />
    </Suspense>
  );
}
