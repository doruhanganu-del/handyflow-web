import Link from "next/link";
import { Home, Wrench, MapPin, Newspaper } from "lucide-react";

const links = [
  { href: "/", label: "Acasă", icon: Home },
  { href: "/meseriasi", label: "Meseriași", icon: Wrench },
  { href: "/locatii-meseriasi", label: "Localități", icon: MapPin },
  { href: "/blog", label: "Blog", icon: Newspaper },
];

/** Top bar inside the dashboard area with links to the public site, so logged-in
 *  professionals can navigate the site without leaving the dashboard shell. */
export function DashboardTopbar() {
  return (
    <header className="sticky top-0 z-30 h-14 bg-white/90 dark:bg-gray-900/90 backdrop-blur border-b border-gray-200 dark:border-gray-700 hidden lg:flex items-center px-4 lg:px-6">
      <nav className="flex items-center gap-1">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <Icon className="h-4 w-4" /> {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
