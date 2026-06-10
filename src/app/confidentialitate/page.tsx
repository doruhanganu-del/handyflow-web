import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";

export const metadata: Metadata = {
  title: "Politica de confidențialitate — HandyFlow",
  description:
    "Cum colectăm, folosim și protejăm datele tale personale pe platforma HandyFlow (GDPR).",
  alternates: { canonical: "/confidentialitate" },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      wpSlug="politica-de-confidentialitate"
      title="Politica de confidențialitate"
    />
  );
}
