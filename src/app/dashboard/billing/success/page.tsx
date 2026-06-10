import Link from "next/link";
import { CheckCircle } from "lucide-react";

export default function BillingSuccessPage() {
  return (
    <div className="flex items-center justify-center min-h-[60vh] p-6">
      <div className="max-w-md w-full text-center">
        <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="h-8 w-8 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
          Abonament activat cu succes!
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mb-8">
          Contul tău PRO este activ. Poți genera oferte și contracte nelimitat.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center min-h-[44px] px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
        >
          Mergi la Dashboard
        </Link>
      </div>
    </div>
  );
}
