import type { Metadata } from "next";
import ContactPageClient from "./ContactPageClient";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with WHATIF about the gallery, wallpapers, the IMAGINE design tool or memberships.",
  alternates: { canonical: "/imagine/contact" },
};

export default function ImagineContactPage() {
  return <ContactPageClient />;
}
