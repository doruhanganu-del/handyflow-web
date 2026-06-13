import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { SiteNav } from "@/components/site/SiteNav";
import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <SiteNav />
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Bun venit înapoi!</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-8">Autentifică-te în contul tău HandyFlow.</p>
          <Suspense fallback={<div className="h-64 flex items-center justify-center text-gray-400 text-sm">Se încarcă...</div>}>
            <LoginForm />
          </Suspense>
          <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            Nu ai cont?{" "}
            <Link href="/auth/register" className="text-blue-600 hover:underline font-medium">
              Înregistrare gratuită
            </Link>
          </p>
        </div>
      </div>
      </div>
    </div>
  );
}
