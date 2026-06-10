import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";

export const metadata: Metadata = {
  title: "Termeni și condiții — HandyFlow",
  description: "Termenii și condițiile de utilizare a platformei HandyFlow.",
  alternates: { canonical: "/termeni" },
};

export default function TermsPage() {
  return <LegalPage wpSlug="termeni-si-conditii" title="Termeni și condiții" />;
}
