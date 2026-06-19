import Link from "next/link";
import { Mail } from "lucide-react";
import { ResendConfirmation } from "@/components/auth/ResendConfirmation";

interface Props {
  searchParams: Promise<{ email?: string }>;
}

export default async function VerifyEmailPage({ searchParams }: Props) {
  const { email } = await searchParams;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50 dark:bg-gray-950">
      <div className="max-w-md w-full text-center">
        <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <Mail className="h-8 w-8 text-blue-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Verifică email-ul</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-2">
          Ți-am trimis un link de confirmare
          {email ? (
            <>
              {" "}la <span className="font-semibold text-gray-800 dark:text-gray-200">{email}</span>
            </>
          ) : null}
          . Verifică inbox-ul și folderul Spam. După confirmare ești redirecționat automat în dashboard.
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mb-8">
          Emailul poate întârzia câteva minute.
        </p>

        {email && (
          <div className="mb-8">
            <ResendConfirmation email={email} />
          </div>
        )}

        <Link href="/auth/login" className="text-blue-600 hover:underline text-sm">
          Înapoi la autentificare
        </Link>
      </div>
    </div>
  );
}
