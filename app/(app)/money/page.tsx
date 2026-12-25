"use client";
import { useEffect, useState } from "react";
import { addEntry, deleteEntry, fetchEntries, formatMoney, Entry } from "./_actions/money";

const input = "w-full bg-background border border-border rounded-md px-3 py-2 text-sm";

export default function Money() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const load = async () => setEntries(await fetchEntries());

  useEffect(() => {
    load();
  }, []);

  const balance = entries.reduce((sum, e) => sum + (e.type === "in" ? Number(e.amount) : -Number(e.amount)), 0);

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
        <div className="text-xs text-muted-foreground">BALANCE</div>
        <div className="text-3xl font-bold text-primary">{formatMoney(balance)}</div>
      </div>

      <form onSubmit={save} className="space-y-2">
        <input name="title" placeholder="What is it for?" required className={input} />
        <input name="amount" type="number" min="0.01" step="0.01" placeholder="Amount" required className={input} />
        <select name="type" className={input}>
          <option value="in">Money in</option>
          <option value="out">Money out</option>
        </select>
        <input name="date" type="date" defaultValue={new Date().toLocaleDateString("en-CA")} required className={input} />
        <button className="w-full bg-primary text-primary-foreground rounded-md py-2 text-sm">ADD</button>
      </form>

      {entries.map((e) => (
        <div key={e.id} className="panel flex justify-between gap-3 text-sm">
          <div className="min-w-0">
            <div className="truncate">{e.title}</div>
            <div className="text-xs text-muted-foreground">{e.date}</div>
          </div>
          <div className="flex gap-3 items-center">
            <span className={e.type === "in" ? "text-success" : "text-destructive"}>
              {e.type === "in" ? "+" : "-"}{formatMoney(Number(e.amount))}
            </span>
            <button onClick={() => remove(e.id)} className="text-muted-foreground">✕</button>
          </div>
        </div>
      ))}
    </div>
  );
}