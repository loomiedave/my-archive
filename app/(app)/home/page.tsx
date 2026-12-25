"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FileText, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { day, expiryLabel } from "@/lib/expiry";
import { Doc } from "../documents/_actions/documents";
import { fetchEntries, formatMoney } from "../money/_actions/money";

export default function HomePage() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [expiring, setExpiring] = useState<Doc[]>([]);
  const [balance, setBalance] = useState<number | null>(null);
  const [greeting, setGreeting] = useState("Welcome");

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
    createClient().from("documents").select("*").order("date", { ascending: false }).limit(5)
      .then(({ data }) => setDocs(data ?? []));
    createClient().from("documents").select("*").lte("expires", day(30)).order("expires")
      .then(({ data }) => setExpiring(data ?? []));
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

      {expiring.map((d) => (
        <Link key={d.id} href="/documents" className="panel block !border-warning">
          <div className="text-xs font-semibold text-warning">{expiryLabel(d.expires)}: {d.expires}</div>
          <div className="truncate text-sm">{d.name}</div>
        </Link>
      ))}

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
