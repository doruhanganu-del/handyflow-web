import type { Metadata } from "next";
import { SiteNav } from "@/components/site/SiteNav";

// Private messaging area — not indexable.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function MesajeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SiteNav />
      <div className="max-w-3xl mx-auto px-4 py-8">{children}</div>
    </div>
  );
}
