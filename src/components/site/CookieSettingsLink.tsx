"use client";

import { OPEN_COOKIE_SETTINGS_EVENT } from "@/lib/consent";

/**
 * Re-opens the cookie preferences modal so visitors can change or withdraw
 * consent at any time (a GDPR requirement). Renders as a footer link by default;
 * pass a className to restyle (e.g. a button on the cookie policy page).
 */
export function CookieSettingsLink({
  className = "hover:text-blue-600 transition-colors",
  children = "Setări cookie-uri",
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT))}
      className={className}
    >
      {children}
    </button>
  );
}
