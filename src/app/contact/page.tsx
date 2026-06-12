import type { Metadata } from "next";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ContactForm } from "@/components/site/ContactForm";
import { withSeoOverride } from "@/lib/seo-data";
import { Mail, MessageCircle } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  return withSeoOverride("/contact", {
    title: "Contact - HandyFlow",
    description: "Ia legătura cu echipa HandyFlow. Îți răspundem cât mai repede la întrebări și propuneri.",
    alternates: { canonical: "/contact" },
  });
}

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SiteNav />
      <div className="max-w-3xl mx-auto px-4 py-12">
        <header className="mb-10 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            Contact
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Ai o întrebare sau o propunere? Scrie-ne.
          </p>
        </header>

        <div className="grid md:grid-cols-5 gap-8">
          <div className="md:col-span-3 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 sm:p-8">
            <ContactForm />
          </div>

          <div className="md:col-span-2 space-y-4">
            <a
              href="mailto:contact@handyflow.ro"
              className="flex items-start gap-3 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 hover:border-blue-300 transition-colors"
            >
              <Mail className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <div className="font-semibold text-gray-900 dark:text-white text-sm">Email</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">contact@handyflow.ro</div>
              </div>
            </a>
            <div className="flex items-start gap-3 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
              <MessageCircle className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <div className="font-semibold text-gray-900 dark:text-white text-sm">Suport</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Răspundem în zilele lucrătoare, în câteva ore.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
