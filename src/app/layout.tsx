import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import { JsonLd, organizationSchema, websiteSchema } from "@/lib/seo";
import { CookieBanner } from "@/components/site/CookieBanner";
import { FloatingJobRequest } from "@/components/site/FloatingJobRequest";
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
      <body suppressHydrationWarning className={`${inter.className} min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100`}>
        {/* Theme: light by default; apply the saved choice before paint (no flash). */}
        <Script id="theme-init" strategy="beforeInteractive">
          {`try{var t=localStorage.getItem('theme');if(t==='dark'){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}`}
        </Script>

        {/* Consent Mode v2 — deny non-essential storage by DEFAULT, before GTM
            loads. beforeInteractive scripts are hoisted into <head> and run ahead
            of the afterInteractive GTM tag below. Re-applies a stored choice on
            repeat visits so there's no flash of denial. */}
        <Script id="consent-default" strategy="beforeInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',functionality_storage:'denied',personalization_storage:'denied',security_storage:'granted',wait_for_update:500});try{var c=JSON.parse(localStorage.getItem('hf_consent_v1'));if(c&&c.v===1){gtag('consent','update',{ad_storage:c.marketing?'granted':'denied',ad_user_data:c.marketing?'granted':'denied',ad_personalization:c.marketing?'granted':'denied',analytics_storage:c.analytics?'granted':'denied',functionality_storage:c.preferences?'granted':'denied',personalization_storage:c.preferences?'granted':'denied',security_storage:'granted'});}}catch(e){}`}
        </Script>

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
        <FloatingJobRequest />
        <CookieBanner />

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
