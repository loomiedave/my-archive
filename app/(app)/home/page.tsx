"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FileText, Lock, Plus, Star } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { day, expiryLabel } from "@/lib/expiry";
import { Tutorial } from "@/components/Tutorial";
import { Viewer } from "../documents/_components/Viewer";
import { Doc } from "../documents/_actions/documents";
import { fetchEntries, formatMoney } from "../money/_actions/money";

export default function HomePage() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [balance, setBalance] = useState<number | null>(null);
  const [greeting, setGreeting] = useState("Welcome");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<Doc | null>(null);

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
    createClient().from("documents").select("*").order("date", { ascending: false })
      .then(({ data }) => setDocs(data ?? []));
    fetchEntries().then((list) =>
      setBalance(list.reduce((s, e) => s + (e.type === "in" ? 1 : -1) * Number(e.amount), 0)),
    );
  }, []);

  const row = (d: Doc) => {
    const warning = expiryLabel(d.expires);
    return (
      <button key={d.id} onClick={() => setView(d)} className="panel w-full flex items-center gap-3 text-left">
        {d.starred ? <Star className="text-primary shrink-0 fill-current" /> : <FileText className="text-primary shrink-0" />}
        <div className="min-w-0">
          <div className="truncate font-semibold text-sm">{d.name}</div>
          <div className="text-xs text-muted-foreground">{d.date}</div>
          {warning && <div className="text-xs font-semibold text-warning">{warning}: {d.expires}</div>}
        </div>
      </button>
    );
  };
  const section = (title: string, list: Doc[]) =>
    list.length > 0 && (
      <>
        <h2 className="font-semibold">{title}</h2>
        {list.map(row)}
      </>
    );
  const found = docs.filter((d) => `${d.name} ${d.note ?? ""}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="page">
      <h1 className="text-2xl font-bold">{greeting}</h1>
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search all folders" className="w-full bg-card border border-border rounded-xl px-3" />

      {search ? (
        found.length ? found.map(row) : <p className="text-sm text-muted-foreground">Nothing found.</p>
      ) : (
        <>
          <Link href="/money" className="block rounded-2xl p-6 bg-gradient-to-br from-[#1b2a4a] to-[#0b111e] text-white border border-[#d4a843]/40 shadow-lg">
            <div className="text-sm opacity-70">Your balance</div>
            <div className="text-3xl font-bold text-[#e5c067]">{balance === null ? "..." : formatMoney(balance)}</div>
          </Link>
          <Link href="/documents" className="flex justify-center items-center gap-2 rounded-2xl py-3 bg-primary text-primary-foreground font-semibold">
            <Plus size={18} /> Add document
          </Link>
          {section("Needs attention", docs.filter((d) => d.expires && d.expires <= day(30)))}
          {section("Important", docs.filter((d) => d.starred))}
          {section("Recent documents", docs.slice(0, 5))}
          <button onClick={() => window.dispatchEvent(new Event("pin-setup"))} className="mx-auto flex items-center gap-2 text-sm text-muted-foreground py-2">
            <Lock size={14} /> PIN lock
          </button>
        </>
      )}
      <Tutorial />
      {view && <Viewer doc={view} onClose={() => setView(null)} />}
    </div>
  );
}
