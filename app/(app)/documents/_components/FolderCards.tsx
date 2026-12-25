"use client";
import { Folder, FolderPlus } from "lucide-react";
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

  return (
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
  );
}
