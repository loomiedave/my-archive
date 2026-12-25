"use client";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { addEntry, deleteEntry, fetchEntries, formatMoney, Entry } from "./_actions/money";

const input = "w-full bg-background border border-border rounded-xl px-3";
const CATEGORIES = ["Salary", "Business", "Food", "Transport", "Rent", "Bills", "Other"];
const total = (list: Entry[], type: Entry["type"]) => list.filter((e) => e.type === type).reduce((s, e) => s + Number(e.amount), 0);

export default function Money() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const load = async () => setEntries(await fetchEntries());

  useEffect(() => {
    load();
  }, []);

  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - (5 - i));
    const key = d.toLocaleDateString("en-CA").slice(0, 7);
    const list = entries.filter((e) => e.date.startsWith(key));
    return { key, label: d.toLocaleDateString("en-GB", { month: "short" }), in: total(list, "in"), out: total(list, "out") };
  });
  const max = Math.max(1, ...months.flatMap((m) => [m.in, m.out]));
  const now = months[5];

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!(await addEntry(new FormData(form)))) return alert("Could not save.");
    form.reset();
    load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this entry?")) return;
    if (!(await deleteEntry(id))) alert("Could not delete.");
    load();
  }

  return (
    <div className="page">
      <div className="panel">
        <div className="text-xs text-muted-foreground">Balance</div>
        <div className="text-3xl font-bold text-primary">{formatMoney(total(entries, "in") - total(entries, "out"))}</div>
        <div className="mt-2 text-xs">This month: <span className="text-success">+{formatMoney(now.in)}</span> <span className="text-destructive">-{formatMoney(now.out)}</span></div>
      </div>

      <div className="panel flex justify-between gap-2">
        {months.map((m) => (
          <div key={m.key} className="flex-1 text-center">
            <div className="h-24 flex items-end justify-center gap-1">
              <div className="w-3 rounded-t bg-success" style={{ height: `${(m.in / max) * 100}%` }} />
              <div className="w-3 rounded-t bg-destructive" style={{ height: `${(m.out / max) * 100}%` }} />
            </div>
            <div className="text-xs text-muted-foreground mt-1">{m.label}</div>
          </div>
        ))}
      </div>

      <form onSubmit={save} className="panel space-y-3">
        <input name="title" placeholder="What is it for?" required className={input} />
        <input name="amount" type="number" inputMode="decimal" min="0.01" step="0.01" placeholder="Amount" required className={input} />
        <div className="grid grid-cols-2 gap-2">
          <select name="type" className={input}>
            <option value="in">Money in</option>
            <option value="out">Money out</option>
          </select>
          <select name="category" className={input}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <input name="date" type="date" defaultValue={new Date().toLocaleDateString("en-CA")} required className={input} />
        <button className="w-full bg-primary text-primary-foreground rounded-xl py-3 font-semibold">Add</button>
      </form>

      {entries.map((e) => (
        <div key={e.id} className="panel flex justify-between items-center gap-3 text-sm">
          <div className="min-w-0">
            <div className="truncate font-semibold">{e.title}</div>
            <div className="text-xs text-muted-foreground">{e.date} {e.category}</div>
          </div>
          <div className="flex gap-2 items-center">
            <span className={e.type === "in" ? "text-success" : "text-destructive"}>{e.type === "in" ? "+" : "-"}{formatMoney(Number(e.amount))}</span>
            <button onClick={() => remove(e.id)} aria-label="Delete" className="p-2 text-muted-foreground"><X size={14} /></button>
          </div>
        </div>
      ))}
    </div>
  );
}
