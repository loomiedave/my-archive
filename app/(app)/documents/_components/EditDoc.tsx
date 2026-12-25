"use client";
import { useAccount } from "@/lib/context/AccountContext";
import { createClient } from "@/lib/supabase/client";
import { Doc } from "../_actions/documents";

const input = "w-full bg-background border border-border rounded-xl px-3";

export function EditDoc({ doc, onDone }: { doc: Doc; onDone: () => void }) {
  const { accounts, selectedAccountId } = useAccount();

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const { error } = await createClient().from("documents").update({
      name: f.get("name"),
      note: f.get("note"),
      expires: f.get("expires") || null,
      account_id: f.get("folder"),
    }).eq("id", doc.id);
    if (error) return alert("Could not save.");
    onDone();
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <form onSubmit={save} className="panel w-full max-w-sm space-y-3">
        <input name="name" defaultValue={doc.name} required className={input} />
        <input name="note" defaultValue={doc.note ?? ""} placeholder="Note" className={input} />
        <label className="block text-xs text-muted-foreground">Expiry date
          <input name="expires" type="date" defaultValue={doc.expires ?? ""} className={input} />
        </label>
        <label className="block text-xs text-muted-foreground">Folder
          <select name="folder" defaultValue={selectedAccountId ?? ""} className={input}>
            {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </label>
        <button className="w-full bg-primary text-primary-foreground rounded-xl py-3 font-semibold">Save</button>
        <button type="button" onClick={onDone} className="w-full text-sm py-2">Cancel</button>
      </form>
    </div>
  );
}
