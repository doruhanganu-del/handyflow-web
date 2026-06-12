import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { JsonLd, organizationSchema, websiteSchema } from "@/lib/seo";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "https://handyflow.ro"),
  title: "HandyFlow — Platforma pentru Meseriași",
  description: "Gestionează oferte, clienți și proiecte. Platforma all-in-one pentru meșteri independenți din România.",
  keywords: "electrician, instalator, constructor, oferte, CRM, meseriași România",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ro" suppressHydrationWarning>
      <body suppressHydrationWarning className={`${inter.className} min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100`}>
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
        {children}
      </body>
    </html>
  );
}
