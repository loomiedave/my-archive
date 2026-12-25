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
