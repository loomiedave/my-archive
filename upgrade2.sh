#!/usr/bin/env bash
set -e
[ -f "app/(app)/home/page.tsx" ] || { echo "Run upgrade.sh first, inside my-archive"; exit 1; }
D="app/(app)/documents"; M="app/(app)/money"

# save the expiry date and money category
grep -q expires "$D/_actions/documents.ts" || sed -i -e 's/date: string; file_path: string };/date: string; file_path: string; expires: string | null };/' -e 's/^    file_path: path,$/&\n    expires: form.get("expires") || null,/' "$D/_actions/documents.ts"
grep -q category "$M/_actions/money.ts" || sed -i -e 's/type: "in" | "out"; date: string };/type: "in" | "out"; date: string; category: string | null };/' -e 's/^    type: form.get("type"),$/&\n    category: form.get("category"),/' "$M/_actions/money.ts"

cat > lib/expiry.ts <<'EOF'
export const day = (offset = 0) => new Date(Date.now() + offset * 86400000).toLocaleDateString("en-CA");

export function expiryLabel(expires: string | null) {
  if (!expires || expires > day(30)) return null;
  return expires < day() ? "Expired" : "Expires soon";
}
EOF

cat > "$D/page.tsx" <<'EOF'
"use client";
import { useCallback, useEffect, useState } from "react";
import { Camera, FileText, Image as ImageIcon, Plus, Trash2, Upload, X } from "lucide-react";
import { useAccount } from "@/lib/context/AccountContext";
import { expiryLabel } from "@/lib/expiry";
import { FolderCards } from "./_components/FolderCards";
import { addDocument, deleteDocument, fetchDocuments, getFileUrl, Doc } from "./_actions/documents";

const input = "w-full bg-background border border-border rounded-xl px-3";
const pick = "flex items-center justify-center gap-2 border border-dashed border-border rounded-xl py-3 text-sm cursor-pointer";
const isImage = (path: string) => /\.(jpe?g|png|gif|webp)$/i.test(path);

export default function Documents() {
  const { selectedAccountId } = useAccount();
  const [docs, setDocs] = useState<Doc[]>([]);
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [view, setView] = useState<{ doc: Doc; url: string } | null>(null);

  const load = useCallback(async () => {
    if (selectedAccountId) setDocs(await fetchDocuments(selectedAccountId));
  }, [selectedAccountId]);

  useEffect(() => {
    load();
  }, [load]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedAccountId) return;
    if (!file) return alert("Choose a file or take a photo.");
    const form = new FormData(e.currentTarget);
    form.set("file", file);
    setSaving(true);
    if (await addDocument(selectedAccountId, form)) {
      setAdding(false);
      setFile(null);
      await load();
    } else alert("Could not save the file.");
    setSaving(false);
  }

  async function open(doc: Doc) {
    const url = await getFileUrl(doc.file_path);
    if (url) setView({ doc, url });
    else alert("Could not open the file.");
  }

  async function remove(doc: Doc) {
    if (!confirm(`Delete ${doc.name}?`)) return;
    if (!(await deleteDocument(doc))) alert("Could not delete.");
    load();
  }

  const shown = docs.filter((d) => `${d.name} ${d.note ?? ""}`.toLowerCase().includes(search.toLowerCase()));
  const choose = (e: React.ChangeEvent<HTMLInputElement>) => setFile(e.target.files?.[0] ?? null);

  return (
    <div className="page">
      <FolderCards />
      <button onClick={() => { setAdding(!adding); setFile(null); }} className="w-full flex justify-center items-center gap-2 bg-primary text-primary-foreground rounded-2xl py-3 font-semibold">
        {adding ? <X size={18} /> : <Plus size={18} />} {adding ? "Close" : "Add document"}
      </button>

      {adding && (
        <form onSubmit={save} className="panel space-y-3">
          <input name="name" placeholder="Document name" required className={input} />
          <label className="block text-xs text-muted-foreground">Date
            <input name="date" type="date" defaultValue={new Date().toLocaleDateString("en-CA")} required className={input} />
          </label>
          <label className="block text-xs text-muted-foreground">Expiry date (optional)
            <input name="expires" type="date" className={input} />
          </label>
          <input name="note" placeholder="Note (optional)" className={input} />
          <div className="grid grid-cols-2 gap-2">
            <label className={pick}><Upload size={16} /> Choose file
              <input type="file" onChange={choose} className="hidden" />
            </label>
            <label className={pick}><Camera size={16} /> Take photo
              <input type="file" accept="image/*" capture="environment" onChange={choose} className="hidden" />
            </label>
          </div>
          {file && <p className="text-xs truncate">{file.name}</p>}
          <button disabled={saving} className="w-full bg-primary text-primary-foreground rounded-xl py-3 font-semibold">
            {saving ? "Saving..." : "Save"}
          </button>
        </form>
      )}

      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search this folder" className={input} />
      {shown.length === 0 && <p className="text-muted-foreground text-sm">No documents found.</p>}
      {shown.map((d) => {
        const Icon = isImage(d.file_path) ? ImageIcon : FileText;
        const warning = expiryLabel(d.expires);
        return (
          <div key={d.id} className="panel flex items-center gap-3">
            <button onClick={() => open(d)} className="flex flex-1 items-center gap-3 text-left min-w-0">
              <Icon className="text-primary shrink-0" />
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">{d.name}</div>
                <div className="text-xs text-muted-foreground truncate">{d.date} {d.note}</div>
                {warning && <div className="text-xs font-semibold text-warning">{warning}: {d.expires}</div>}
              </div>
            </button>
            <button onClick={() => remove(d)} aria-label="Delete" className="p-2 text-destructive"><Trash2 size={16} /></button>
          </div>
        );
      })}

      {view && (
        <div className="fixed inset-0 z-50 bg-background flex flex-col p-4 gap-3" style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 1rem)" }}>
          <div className="flex justify-between items-center gap-3">
            <span className="font-semibold truncate">{view.doc.name}</span>
            <button onClick={() => setView(null)} aria-label="Close" className="p-2"><X /></button>
          </div>
          <div className="flex-1 min-h-0 flex items-center justify-center">
            {isImage(view.doc.file_path)
              ? <img src={view.url} alt={view.doc.name} className="max-h-full max-w-full object-contain" />
              : <FileText size={64} className="text-primary" />}
          </div>
          <a href={view.url} target="_blank" rel="noreferrer" className="text-center bg-primary text-primary-foreground rounded-xl py-3 font-semibold">Open file</a>
        </div>
      )}
    </div>
  );
}
EOF

cat > "$M/page.tsx" <<'EOF'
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
EOF

# expiry warnings on the home screen
H="app/(app)/home/page.tsx"
grep -q expiryLabel "$H" || sed -i \
 -e 's#^import { createClient }.*#&\nimport { day, expiryLabel } from "@/lib/expiry";#' \
 -e 's#^  const \[docs, setDocs\].*#&\n  const [expiring, setExpiring] = useState<Doc[]>([]);#' \
 -e 's#^    fetchEntries().then.*#    createClient().from("documents").select("*").lte("expires", day(30)).order("expires")\n      .then(({ data }) => setExpiring(data ?? []));\n&#' \
 -e 's#^      <h2 className="font-semibold">Recent documents</h2>#      {expiring.map((d) => (\n        <Link key={d.id} href="/documents" className="panel block !border-warning">\n          <div className="text-xs font-semibold text-warning">{expiryLabel(d.expires)}: {d.expires}</div>\n          <div className="truncate text-sm">{d.name}</div>\n        </Link>\n      ))}\n\n&#' "$H"
echo "Done. Now run: pnpm dev"
