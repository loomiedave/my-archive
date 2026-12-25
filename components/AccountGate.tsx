"use client";
import { useState } from "react";
import { useAccount } from "@/lib/context/AccountContext";
import { createAccount } from "@/app/(app)/documents/_actions/accounts";

export function AccountGate({ children }: { children: React.ReactNode }) {
  const { accounts, loading, refreshAccounts, setSelectedAccountId } = useAccount();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  if (loading) return null;
  if (accounts.length > 0) return <>{children}</>;

  async function handleCreate() {
    if (!name.trim()) return;
    setSaving(true);
    const created = await createAccount(name.trim());
    if (created) {
      await refreshAccounts();
      setSelectedAccountId(created.id);
    }
    setSaving(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6">
      <div className="w-full max-w-sm text-center">
        <h1 className="text-foreground text-[15px] tracking-[0.2em] font-semibold mb-2">
          CREATE YOUR FIRST FOLDER
        </h1>
        <p className="text-muted-foreground text-[13px] mb-6">
          Give it a name, for example Personal, School or Work.
        </p>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleCreate()}
          placeholder="Folder name"
          className="w-full bg-background border border-border rounded-md text-foreground text-[14px] px-3 py-2 mb-3 outline-none"
        />
        <button
          onClick={handleCreate}
          disabled={saving || !name.trim()}
          className="w-full bg-primary text-primary-foreground text-[14px] tracking-[0.1em] font-semibold rounded-md py-2 disabled:opacity-50"
        >
          {saving ? "CREATING..." : "CREATE FOLDER"}
        </button>
      </div>
    </div>
  );
}
