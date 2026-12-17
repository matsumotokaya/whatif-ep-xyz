import type { Metadata } from "next";
import { Suspense } from "react";
import { ImaginePublicPagesApp } from "@/components/editor/ImaginePublicPagesApp";

export const metadata: Metadata = {
  title: "WHATIF Specified Commercial Transactions Act",
  description: "Specified Commercial Transactions Act notice for WHATIF.",
  alternates: { canonical: "/imagine/legal/specified-commercial-transactions-act" },
};

export default function ImagineCommercialPage() {
  return (
    <Suspense fallback={null}>
      <ImaginePublicPagesApp page="commercial" />
    </Suspense>
  );
}
