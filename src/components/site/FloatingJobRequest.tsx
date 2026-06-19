"use client";

import { usePathname } from "next/navigation";
import { JobRequestModal } from "@/components/site/JobRequestModal";

// Routes where the floating "request a quote" button should NOT appear
// (authenticated app areas — it's a client-facing acquisition CTA).
const HIDDEN_PREFIXES = ["/dashboard", "/auth", "/onboarding", "/mesaje"];

export function FloatingJobRequest() {
  const pathname = usePathname();
  if (HIDDEN_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return null;
  }
  return <JobRequestModal floating label="Cere o ofertă" />;
}
