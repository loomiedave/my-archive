"use client";
import { useCallback, useEffect, useState } from "react";
import { Camera, Pencil, Star, Plus, Trash2, Upload, X } from "lucide-react";
import { useAccount } from "@/lib/context/AccountContext";
import { expiryLabel } from "@/lib/expiry";
import { createClient } from "@/lib/supabase/client";
import { EditDoc } from "./_components/EditDoc";
import { FilePreview } from "./_components/FilePreview";
import { Thumb } from "./_components/Thumb";
import { Viewer } from "./_components/Viewer";
import { FolderCards } from "./_components/FolderCards";
import { addDocument, deleteDocument, fetchDocuments, Doc } from "./_actions/documents";

const input = "w-full bg-background border border-border rounded-xl px-3";
const pick = "flex items-center justify-center gap-2 border border-dashed border-border rounded-xl py-3 text-sm cursor-pointer";

export default function Documents() {
  const { selectedAccountId } = useAccount();
  const [docs, setDocs] = useState<Doc[]>([]);
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [view, setView] = useState<Doc | null>(null);
  const [editing, setEditing] = useState<Doc | null>(null);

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
      setSaved(true);
      setTimeout(() => setSaved(false), 4000);
    } else alert("Could not save the file.");
    setSaving(false);
  }

  async function star(doc: Doc) {
    const { error } = await createClient().from("documents").update({ starred: !doc.starred }).eq("id", doc.id);
    if (error) alert("Could not save.");
    load();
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

      {saved && <p role="status" className="panel !border-success text-success text-sm font-semibold">✓ Document uploaded</p>}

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
          {file && <FilePreview file={file} />}
          <button disabled={saving} className="w-full bg-primary text-primary-foreground rounded-xl py-3 font-semibold">
            {saving ? "Uploading, please wait..." : "Save"}
          </button>
        </form>
      )}

      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search this folder" className={input} />
      {shown.length === 0 && <p className="text-muted-foreground text-sm">No documents found.</p>}
      {shown.map((d) => {
                const warning = expiryLabel(d.expires);
        return (
          <div key={d.id} className="panel flex items-center gap-3">
            <button onClick={() => setView(d)} className="flex flex-1 items-center gap-3 text-left min-w-0">
              <Thumb path={d.file_path} />
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">{d.name}</div>
                <div className="text-xs text-muted-foreground truncate">{d.date} {d.note}</div>
                {warning && <div className="text-xs font-semibold text-warning">{warning}: {d.expires}</div>}
              </div>
            </button>
            <button onClick={() => star(d)} aria-label="Important" className="p-2 text-primary"><Star size={16} className={d.starred ? "fill-current" : ""} /></button>
            <button onClick={() => setEditing(d)} aria-label="Edit" className="p-2"><Pencil size={16} /></button>
            <button onClick={() => remove(d)} aria-label="Delete" className="p-2 text-destructive"><Trash2 size={16} /></button>
          </div>
        );
      })}

      {view && <Viewer doc={view} onClose={() => setView(null)} />}
      {editing && <EditDoc doc={editing} onDone={() => { setEditing(null); load(); }} />}
    </div>
  );
}
