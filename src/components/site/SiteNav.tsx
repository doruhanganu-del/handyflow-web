import Link from "next/link";
import Image from "next/image";
import { ThemeToggle } from "./ThemeToggle";

/** Canonical public top navigation — used on every public page. */
export function SiteNav() {
  return (
    <nav className="border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-blue-600">
          <Image src="/handyflow-logo.png" alt="HandyFlow" width={28} height={28} className="rounded" priority />
          HandyFlow
        </Link>
        <div className="flex items-center gap-5">
          <Link
            href="/meseriasi"
            className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 hidden sm:flex items-center min-h-[44px]"
          >
            Meseriași
          </Link>
          <Link
            href="/locatii-meseriasi"
            className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 hidden sm:flex items-center min-h-[44px]"
          >
            Localități
          </Link>
          <Link
            href="/blog"
            className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 hidden sm:flex items-center min-h-[44px]"
          >
            Blog
          </Link>
          <ThemeToggle />
          <Link
            href="/auth/login"
            className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 flex items-center min-h-[44px]"
          >
            Autentificare
          </Link>
          <Link
            href="/auth/register"
            className="inline-flex items-center justify-center min-h-[44px] px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            Înregistrare
          </Link>
        </div>
      </div>
    </nav>
  );
}
