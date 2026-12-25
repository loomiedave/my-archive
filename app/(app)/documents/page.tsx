"use client";
import { useCallback, useEffect, useState } from "react";
import { useAccount } from "@/lib/context/AccountContext";
import { FolderCards } from "./_components/FolderCards";
import { addDocument, deleteDocument, fetchDocuments, getFileUrl, Doc } from "./_actions/documents";

const input = "w-full bg-background border border-border rounded-md px-3 py-2 text-sm";

export default function Documents() {
  const { selectedAccountId } = useAccount();
  const [docs, setDocs] = useState<Doc[]>([]);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (selectedAccountId) setDocs(await fetchDocuments(selectedAccountId));
  }, [selectedAccountId]);

  useEffect(() => {
    load();
  }, [load]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedAccountId) return;
    const form = e.currentTarget;
    setSaving(true);
    if (await addDocument(selectedAccountId, new FormData(form))) {
      form.reset();
      await load();
    } else alert("Could not save the file.");
    setSaving(false);
  }

  async function open(doc: Doc) {
    const url = await getFileUrl(doc.file_path);
    if (url) window.location.assign(url);
  }

  async function remove(doc: Doc) {
    if (!confirm(`Delete ${doc.name}?`)) return;
    if (!(await deleteDocument(doc))) alert("Could not delete.");
    load();
  }

  return (
    <div className="page">
      <FolderCards />
      <form onSubmit={save} className="panel space-y-2">
        <input name="name" placeholder="Document name" required className={input} />
        <input name="date" type="date" defaultValue={new Date().toLocaleDateString("en-CA")} required className={input} />
        <input name="note" placeholder="Note (optional)" className={input} />
        <input name="file" type="file" required className={input} />
        <button disabled={saving} className="w-full bg-primary text-primary-foreground rounded-md py-2 text-sm">
          {saving ? "SAVING..." : "SAVE DOCUMENT"}
        </button>
      </form>

      {docs.length === 0 && <p className="text-muted-foreground text-sm">No documents in this folder.</p>}
      {docs.map((d) => (
        <div key={d.id} className="panel flex justify-between gap-3">
          <button onClick={() => open(d)} className="text-left min-w-0">
            <div className="text-sm font-semibold truncate">{d.name}</div>
            <div className="text-xs text-muted-foreground">{d.date} {d.note}</div>
          </button>
          <button onClick={() => remove(d)} className="text-destructive text-xs">DELETE</button>
        </div>
      ))}
    </div>
  );
}