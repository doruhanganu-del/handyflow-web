"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import {
  LayoutDashboard, User, LogOut, Menu, X, Star,
  Images, Briefcase, Award, MessageSquareQuote, CreditCard, MessageCircle
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/mesaje", label: "Mesaje", icon: MessageCircle },
  { href: "/dashboard/profile", label: "Profil public", icon: User },
  { href: "/dashboard/photos", label: "Portofoliu", icon: Images },
  { href: "/dashboard/services", label: "Servicii", icon: Briefcase },
  { href: "/dashboard/certifications", label: "Certificări", icon: Award },
  { href: "/dashboard/reviews", label: "Recenzii", icon: MessageSquareQuote },
  { href: "/dashboard/billing", label: "Abonament", icon: CreditCard },
];

interface Props {
  displayName: string;
  avatarUrl?: string | null;
  isPro?: boolean | null;
}

export function DashboardNav({ displayName, avatarUrl, isPro }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const NavContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-5 flex items-center justify-between">
        <Link href="/dashboard" className="text-xl font-bold text-blue-600">HandyFlow</Link>
        <button className="lg:hidden" onClick={() => setOpen(false)}>
          <X className="h-5 w-5 text-gray-500" />
        </button>
      </div>

      {/* Membership status */}
      <div className="px-4 mb-4">
        {isPro ? (
          <div className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl px-3 py-2 text-xs font-semibold">
            <Star className="h-3.5 w-3.5" /> Premium activ
          </div>
        ) : (
          <Link
            href="/dashboard/billing"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium border bg-yellow-50 border-yellow-200 text-yellow-700 dark:bg-yellow-900/20 dark:border-yellow-700 dark:text-yellow-300 hover:bg-yellow-100"
          >
            <Star className="h-3.5 w-3.5" /> Treci la Premium
          </Link>
        )}
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 flex flex-col gap-1 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[44px]",
                active
                  ? "bg-blue-600 text-white"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              )}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User + logout */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-300 font-semibold text-sm flex-shrink-0">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-gray-900 dark:text-white truncate">{displayName}</div>
            {isPro && <Badge variant="blue" className="text-[10px]">Premium</Badge>}
          </div>
          <ThemeToggle />
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 w-full text-sm text-gray-500 dark:text-gray-400 hover:text-red-500 transition-colors py-1"
        >
          <LogOut className="h-4 w-4" /> Deconectare
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 h-14 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 flex items-center px-4 gap-3">
        <button onClick={() => setOpen(true)} className="min-h-[44px] min-w-[44px] flex items-center justify-center">
          <Menu className="h-5 w-5 text-gray-700 dark:text-gray-300" />
        </button>
        <span className="text-lg font-bold text-blue-600">HandyFlow</span>
      </div>

      {/* Mobile drawer overlay */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative w-72 bg-white dark:bg-gray-900 h-full shadow-xl flex flex-col">
            <NavContent />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:flex w-64 flex-shrink-0 flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 h-screen sticky top-0">
        <NavContent />
      </div>

      {/* Mobile spacer */}
      <div className="lg:hidden h-14 flex-shrink-0" />
    </>
  );
}
