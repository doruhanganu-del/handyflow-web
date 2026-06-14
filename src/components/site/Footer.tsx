import Link from "next/link";
import { CookieSettingsLink } from "./CookieSettingsLink";

/** Canonical public footer — used on every public page. */
export function Footer() {
  return (
    <footer className="border-t border-gray-200 dark:border-gray-800 py-8 px-4 text-center text-sm text-gray-500 dark:text-gray-400">
      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 mb-3">
        <Link href="/meseriasi" className="hover:text-blue-600 transition-colors">Meseriași</Link>
        <span>·</span>
        <Link href="/locatii-meseriasi" className="hover:text-blue-600 transition-colors">Localități</Link>
        <span>·</span>
        <Link href="/profesionisti" className="hover:text-blue-600 transition-colors">Pentru profesioniști</Link>
        <span>·</span>
        <Link href="/despre-noi" className="hover:text-blue-600 transition-colors">Despre noi</Link>
        <span>·</span>
        <Link href="/blog" className="hover:text-blue-600 transition-colors">Blog</Link>
        <span>·</span>
        <Link href="/contact" className="hover:text-blue-600 transition-colors">Contact</Link>
        <span>·</span>
        <Link href="/termeni" className="hover:text-blue-600 transition-colors">Termeni</Link>
        <span>·</span>
        <Link href="/confidentialitate" className="hover:text-blue-600 transition-colors">Confidențialitate</Link>
        <span>·</span>
        <Link href="/cookies" className="hover:text-blue-600 transition-colors">Cookies</Link>
        <span>·</span>
        <CookieSettingsLink />
      </div>
      <div>
        © {new Date().getFullYear()}{" "}
        <Link href="/" className="font-medium text-gray-600 dark:text-gray-300 hover:text-blue-600 transition-colors">
          HandyFlow
        </Link>
        . Toate drepturile rezervate.
      </div>
      <div className="mt-2">
        O platformă marca{" "}
        <a
          href="https://seo2agency.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-gray-600 dark:text-gray-300 hover:text-blue-600 transition-colors"
        >
          O2 Digital
        </a>
      </div>
    </footer>
  );
}
