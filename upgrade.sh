#!/usr/bin/env bash
set -e
[ -f "app/(app)/documents/page.tsx" ] || { echo "Run this inside my-archive"; exit 1; }
pnpm add @fontsource-variable/manrope
mkdir -p "app/(app)/home"

cat > app/globals.css <<'EOF'
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 40 30% 97%; --foreground: 222 47% 11%;
    --card: 0 0% 100%; --card-foreground: 222 47% 11%;
    --popover: 0 0% 100%; --popover-foreground: 222 47% 11%;
    --primary: 38 80% 30%; --primary-foreground: 0 0% 100%;
    --secondary: 40 20% 91%; --secondary-foreground: 222 47% 11%;
    --muted: 40 20% 92%; --muted-foreground: 220 12% 38%;
    --accent: 40 40% 90%; --accent-foreground: 222 47% 11%;
    --success: 160 75% 27%; --success-foreground: 0 0% 100%;
    --destructive: 355 70% 46%; --destructive-foreground: 0 0% 100%;
    --warning: 38 92% 40%; --warning-foreground: 0 0% 100%;
    --border: 38 18% 86%; --input: 38 18% 86%; --ring: 38 80% 40%;
    --radius: 1rem;
    --font-sans: "Manrope Variable", system-ui, sans-serif;
    --font-mono: var(--font-sans);
  }
  .dark {
    --background: 222 47% 8%; --foreground: 40 30% 95%;
    --card: 222 40% 12%; --card-foreground: 40 30% 95%;
    --popover: 222 40% 12%; --popover-foreground: 40 30% 95%;
    --primary: 43 72% 58%; --primary-foreground: 222 47% 9%;
    --secondary: 222 30% 18%; --secondary-foreground: 40 30% 95%;
    --muted: 222 30% 17%; --muted-foreground: 220 15% 66%;
    --accent: 222 30% 20%; --accent-foreground: 40 30% 95%;
    --success: 160 65% 48%; --success-foreground: 222 47% 9%;
    --destructive: 355 80% 66%; --destructive-foreground: 222 47% 9%;
    --warning: 38 90% 58%; --warning-foreground: 222 47% 9%;
    --border: 222 28% 20%; --input: 222 28% 22%; --ring: 43 72% 58%;
  }
  * { @apply border-border; }
  body { @apply bg-background text-foreground; font-family: var(--font-sans); }
  input, select { min-height: 2.75rem; font-size: 16px; }
}
@layer components {
  .page { @apply max-w-2xl mx-auto p-5 space-y-5; animation: rise .35s ease-out; }
  .panel { @apply bg-card border border-border rounded-2xl p-4 shadow-sm; }
}
@keyframes rise { from { opacity: 0; transform: translateY(8px); } }
EOF

# font and colours
sed -i -e '/next\/font\/google/d' -e '/^const geist/,/^})/d' -e 's/ className={`${geistSans.variable} ${geistMono.variable}`}//' -e 's/font-mono">/font-sans">/' -e 's/#4f7cff/#d4a843/g' app/layout.tsx
grep -q manrope app/layout.tsx || sed -i 's#^import "./globals.css";#import "@fontsource-variable/manrope";\nimport "./globals.css";#' app/layout.tsx
sed -i 's/#0e1015/#0b111e/g' public/manifest.json
sed -i -e 's/#f7f9fd/#f9f8f5/' -e 's/#131722/#0b111e/' components/theme-color-updater.tsx

cat > components/nav.tsx <<'EOF'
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
      <img src="/manico.png" alt="" className="w-8 h-8 rounded-lg" />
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
EOF

# room for the side menu and bottom bar
grep -q "sm:pl-56" "app/(app)/layout.tsx" || sed -i 's#{children}$#<div className="sm:pl-56 pb-24 sm:pb-0">{children}</div>#; s#<>{children}</>#<>{children}</>#' "app/(app)/layout.tsx"

# money format, shared with the home screen
M="app/(app)/money"
grep -q formatMoney "$M/_actions/money.ts" || {
  CUR=$(grep -o 'const CURRENCY = "[^"]*"' "$M/page.tsx" | cut -d'"' -f2)
  echo "export const formatMoney = (n: number) => \`\${n.toLocaleString(\"en-GB\")} ${CUR:-CFA}\`;" >> "$M/_actions/money.ts"
  sed -i -e '/^const CURRENCY/d' -e '/^const money = /d' -e 's/{money(/{formatMoney(/g' -e 's/fetchEntries, Entry }/fetchEntries, formatMoney, Entry }/' -e 's/max-w-xl mx-auto p-5 space-y-4/page/' -e 's/bg-card border border-border rounded-md p-[34]/panel/g' -e 's/text-2xl font-semibold/text-3xl font-bold text-primary/' "$M/page.tsx"
}

cat > "app/(app)/home/page.tsx" <<'EOF'
"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FileText, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Doc } from "../documents/_actions/documents";
import { fetchEntries, formatMoney } from "../money/_actions/money";

export default function HomePage() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [balance, setBalance] = useState<number | null>(null);
  const [greeting, setGreeting] = useState("Welcome");

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
    createClient().from("documents").select("*").order("date", { ascending: false }).limit(5)
      .then(({ data }) => setDocs(data ?? []));
    fetchEntries().then((list) =>
      setBalance(list.reduce((s, e) => s + (e.type === "in" ? 1 : -1) * Number(e.amount), 0)),
    );
  }, []);

  return (
    <div className="page">
      <h1 className="text-2xl font-bold">{greeting}</h1>

      <Link href="/money" className="block rounded-2xl p-6 bg-gradient-to-br from-[#1b2a4a] to-[#0b111e] text-white border border-[#d4a843]/40 shadow-lg">
        <div className="text-sm opacity-70">Your balance</div>
        <div className="text-3xl font-bold text-[#e5c067]">{balance === null ? "..." : formatMoney(balance)}</div>
      </Link>

      <Link href="/documents" className="flex justify-center items-center gap-2 rounded-2xl py-3 bg-primary text-primary-foreground font-semibold">
        <Plus size={18} /> Add document
      </Link>

      <h2 className="font-semibold">Recent documents</h2>
      {docs.length === 0 && <p className="text-sm text-muted-foreground">Nothing saved yet.</p>}
      {docs.map((d) => (
        <Link key={d.id} href="/documents" className="panel flex items-center gap-3">
          <FileText className="text-primary shrink-0" />
          <div className="min-w-0">
            <div className="truncate font-semibold text-sm">{d.name}</div>
            <div className="text-xs text-muted-foreground">{d.date}</div>
          </div>
        </Link>
      ))}
    </div>
  );
}
EOF

# folder cards on the documents page
mkdir -p "app/(app)/documents/_components"
cat > "app/(app)/documents/_components/FolderCards.tsx" <<'EOF'
"use client";
import { Folder, FolderPlus } from "lucide-react";
import { useAccount } from "@/lib/context/AccountContext";
import { createAccount } from "../_actions/accounts";

const COLORS = ["text-amber-500", "text-sky-500", "text-emerald-500", "text-rose-500", "text-violet-500"];
const card = "panel flex flex-col items-start gap-2 text-sm font-semibold min-w-0";

export function FolderCards() {
  const { accounts, selectedAccountId, setSelectedAccountId, refreshAccounts } = useAccount();

  async function addFolder() {
    const name = prompt("Folder name")?.trim();
    if (!name) return;
    const created = await createAccount(name);
    if (!created) return alert("Could not create folder.");
    await refreshAccounts();
    setSelectedAccountId(created.id);
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {accounts.map((a, i) => (
        <button key={a.id} onClick={() => setSelectedAccountId(a.id)} className={`${card} ${a.id === selectedAccountId ? "!border-primary ring-1 ring-primary" : ""}`}>
          <Folder className={COLORS[i % COLORS.length]} />
          <span className="truncate w-full text-left">{a.name}</span>
        </button>
      ))}
      <button onClick={addFolder} className={`${card} border-dashed text-muted-foreground`}>
        <FolderPlus /> New folder
      </button>
    </div>
  );
}
EOF
rm -f "app/(app)/documents/_components/AccountSwitcher.tsx"

D="app/(app)/documents/page.tsx"
grep -q FolderCards "$D" || sed -i -e 's#^import { useAccount }.*#&\nimport { FolderCards } from "./_components/FolderCards";#' -e 's/max-w-xl mx-auto p-5 space-y-4/page/' -e 's#^      <form onSubmit={save} className="space-y-2">#      <FolderCards />\n      <form onSubmit={save} className="panel space-y-2">#' -e 's/bg-card border border-border rounded-md p-3/panel/' "$D"

sed -i 's#"/documents"#"/home"#g' components/{login-form,update-password-form,OnboardingContent}.tsx
echo "Done. Now run: pnpm dev"
