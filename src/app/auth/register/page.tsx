import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { ProBenefitsModal } from "@/components/site/ProBenefitsModal";
import { SiteNav } from "@/components/site/SiteNav";
import Link from "next/link";

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <SiteNav />
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Creează cont gratuit</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-1">
            Cont gratuit pe viață, cu profil publicat gratuit în director. Începi cu 30 de zile PRO gratuit, fără card de credit.
          </p>
          <p className="text-sm mb-6">
            <ProBenefitsModal label="Vezi ce include PRO →" />
          </p>
          <Suspense fallback={<div className="h-64 flex items-center justify-center text-gray-400 text-sm">Se încarcă...</div>}>
            <RegisterForm />
          </Suspense>
          <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            Ai deja cont?{" "}
            <Link href="/auth/login" className="text-blue-600 hover:underline font-medium">
              Autentifică-te
            </Link>
          </p>
        </div>
      </div>
      </div>
    </div>
  );
}
