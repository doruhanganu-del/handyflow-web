"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { User } from "lucide-react";

/**
 * Auth entry points in the top nav. On desktop: an "Autentificare" link plus an
 * "Înregistrare" button (as before). On mobile: a single account icon (person
 * silhouette) that opens a dropdown holding both options.
 */
export function AccountMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <>
      {/* Desktop */}
      <Link
        href="/auth/login"
        className="hidden sm:flex text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 items-center min-h-[44px]"
      >
        Autentificare
      </Link>
      <Link
        href="/auth/register"
        className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors"
      >
        Înregistrare
      </Link>

      {/* Mobile: account icon + dropdown */}
      <div className="relative sm:hidden" ref={ref}>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label="Cont"
          aria-haspopup="menu"
          aria-expanded={open}
          className="inline-flex items-center justify-center h-10 w-10 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <User className="h-6 w-6" />
        </button>
        {open && (
          <div
            role="menu"
            className="absolute right-0 mt-2 w-48 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xl p-1.5 z-50"
          >
            <Link
              href="/auth/login"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-blue-600"
            >
              Autentificare
            </Link>
            <Link
              href="/auth/register"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-blue-600"
            >
              Înregistrare
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
