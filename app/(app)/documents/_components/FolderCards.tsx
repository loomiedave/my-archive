"use client";
import { Folder, FolderPlus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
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

  async function deleteFolder() {
    const folder = accounts.find((a) => a.id === selectedAccountId);
    if (!folder || !confirm(`Delete "${folder.name}" and ALL the documents inside it? You cannot undo this.`)) return;
    const supabase = createClient();
    const { data, error } = await supabase.from("documents").select("file_path").eq("account_id", folder.id);
    if (error) return alert("Could not delete folder.");
    if (data.length) {
      const removed = await supabase.storage.from("documents").remove(data.map((d) => d.file_path));
      if (removed.error) return alert("Could not delete the files.");
    }
    const result = await supabase.from("accounts").delete().eq("id", folder.id);
    if (result.error) return alert("Could not delete folder.");
    await refreshAccounts();
  }

  return (
    <div className="space-y-2">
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
      <button onClick={deleteFolder} className="ml-auto flex items-center gap-1 text-xs text-destructive py-2">
        <Trash2 size={14} /> Delete selected folder
      </button>
    </div>
  );
}
