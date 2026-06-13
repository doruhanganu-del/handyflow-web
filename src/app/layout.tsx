import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import { JsonLd, organizationSchema, websiteSchema } from "@/lib/seo";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "latin-ext"] });

// GTM id comes from env (set in Vercel). GA4 is configured INSIDE GTM, so there
// is no separate gtag here (avoids double-counting). Tag renders only when set.
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "https://handyflow.ro"),
  title: "HandyFlow - Platforma #1 pentru meseriași",
  description: "Găsește meseriași verificați în România pe HandyFlow: electricieni, instalatori, constructori și alți specialiști în orașul tău.",
  keywords: "electrician, instalator, constructor, oferte, CRM, meseriași România",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ro" suppressHydrationWarning>
      <body suppressHydrationWarning className={`${inter.className} min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100`}>
        {/* Google Tag Manager (noscript fallback) */}
        {GTM_ID && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}

        <JsonLd data={[organizationSchema(), websiteSchema()]} />
        {children}

        {/* Google Tag Manager (GA4 lives inside GTM) */}
        {GTM_ID && (
          <Script id="gtm" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
          </Script>
        )}
      </body>
    </html>
  );
}
