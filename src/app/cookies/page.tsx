import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";

export const metadata: Metadata = {
  title: "Politica de cookies - HandyFlow",
  description: "Cum folosim cookie-urile pe platforma HandyFlow.",
  alternates: { canonical: "/cookies" },
};

export default function CookiesPage() {
  return <LegalPage wpSlug="politica-cookies" title="Politica de cookies" />;
}
