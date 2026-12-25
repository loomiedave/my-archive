"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FileText, Home, LogOut, Wallet } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ThemeToggle } from "@/components/theme-toggle";

const LINKS = [
  { href: "/home", label: "Home", Icon: Home },
  { href: "/documents", label: "Documents", Icon: FileText },
  { href: "/money", label: "Money", Icon: Wallet },
];

export default function Nav() {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    await createClient().auth.signOut();
    router.push("/auth/login");
  }

  const actions = (
    <div className="flex items-center gap-3">
      <ThemeToggle />
      <button onClick={signOut} aria-label="Sign out" className="p-2 text-muted-foreground">
        <LogOut size={18} />
      </button>
    </div>
  );
  const brand = (
    <span className="flex items-center gap-2 font-bold">
      <img src="/logo.png" alt="" className="w-8 h-8 rounded-lg" />
      My Archive
    </span>
  );
  const item = (active: boolean) => (active ? "text-primary" : "text-muted-foreground");

  return (
    <>
      <header
        className="sm:hidden sticky top-0 z-40 flex justify-between items-center px-4 py-2 bg-background/90 backdrop-blur"
        style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 0.5rem)" }}
      >
        {brand}
        {actions}
      </header>

      <aside className="hidden sm:flex fixed inset-y-0 left-0 w-56 flex-col gap-2 p-4 bg-card border-r border-border">
        {brand}
        <nav className="flex-1 mt-6 space-y-1">
          {LINKS.map(({ href, label, Icon }) => (
            <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-2 ${item(pathname === href)} ${pathname === href ? "bg-muted" : ""}`}>
              <Icon size={18} /> {label}
            </Link>
          ))}
        </nav>
        {actions}
      </aside>

      <nav
        className="sm:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-3 bg-card border-t border-border"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        {LINKS.map(({ href, label, Icon }) => (
          <Link key={href} href={href} className={`flex flex-col items-center gap-1 py-2 text-xs ${item(pathname === href)}`}>
            <Icon size={20} /> {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
