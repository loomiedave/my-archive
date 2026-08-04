"use client";
import { useState, useRef, useEffect } from "react";
import { useAccount } from "@/lib/context/AccountContext";
import { createAccount, updateAccount } from "../_actions/accounts";

export function AccountSwitcher({ className = "" }: { className?: string }) {
  const { accounts, selectedAccountId, setSelectedAccountId, loading, refreshAccounts, balances } = useAccount();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editBalance, setEditBalance] = useState("");
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newBalance, setNewBalance] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setEditingId(null);
        setCreating(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  if (loading || accounts.length === 0) return null;

  const selected = accounts.find((a) => a.id === selectedAccountId);

  function startEdit(a: (typeof accounts)[number]) {
    setEditingId(a.id);
    setEditName(a.name);
    setEditBalance(String(a.starting_balance));
  }

  async function saveEdit() {
    if (!editingId || !editName.trim()) return;
    await updateAccount(editingId, {
      name: editName.trim(),
      starting_balance: parseFloat(editBalance) || 0,
    });
    await refreshAccounts();
    setEditingId(null);
  }

  async function saveNew() {
    if (!newName.trim()) return;
    const created = await createAccount(newName.trim(), parseFloat(newBalance) || 0);
    if (created) {
      await refreshAccounts();
      setSelectedAccountId(created.id);
    }
    setCreating(false);
    setNewName("");
    setNewBalance("");
  }

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-2 bg-background border border-border rounded-md text-foreground text-[13px] tracking-[0.05em] px-2 py-1 cursor-pointer truncate"
      >
        <span className="truncate">
          {selected?.name.toUpperCase() ?? "SELECT"}
          {selected && balances[selected.id]?.current != null && (
            <span className="text-muted-foreground ml-1">
              (${balances[selected.id].current!.toFixed(2)})
            </span>
          )}
        </span>
        <span className="text-muted-foreground shrink-0">▾</span>
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1 w-64 max-w-[80vw] bg-background border border-border rounded-md shadow-lg z-50 py-1">
          {selected && balances[selected.id] && (
            <div className="px-3 py-2 border-b border-border">
              <div className="text-muted-foreground text-[11px] tracking-[0.08em]">
                STARTING: ${balances[selected.id].starting.toFixed(2)}
              </div>
              <div className="text-foreground text-[13px] tracking-[0.05em] font-semibold">
                CURRENT: {balances[selected.id].current != null ? `$${balances[selected.id].current!.toFixed(2)}` : "—"}
              </div>
            </div>
          )}
          {accounts.map((a) => (
            <div key={a.id} className="px-2 py-1">
              {editingId === a.id ? (
                <div className="flex flex-col gap-1 py-1">
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="bg-background border border-border rounded-md text-foreground text-[13px] px-2 py-1 outline-none"
                    placeholder="Account name"
                  />
                  <input
                    type="number"
                    value={editBalance}
                    onChange={(e) => setEditBalance(e.target.value)}
                    className="bg-background border border-border rounded-md text-foreground text-[13px] px-2 py-1 outline-none"
                    placeholder="Starting balance"
                  />
                  <div className="flex gap-2 mt-1">
                    <button
                      onClick={saveEdit}
                      className="flex-1 bg-primary text-primary-foreground text-[12px] tracking-[0.05em] rounded-md py-1"
                    >
                      SAVE
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="flex-1 border border-border text-muted-foreground text-[12px] tracking-[0.05em] rounded-md py-1"
                    >
                      CANCEL
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => {
                      setSelectedAccountId(a.id);
                      setOpen(false);
                    }}
                    className={`flex-1 text-left text-[13px] tracking-[0.05em] py-1 truncate ${
                      a.id === selectedAccountId ? "text-primary font-semibold" : "text-foreground"
                    }`}
                  >
                    {a.name.toUpperCase()}
                  </button>
                  <button
                    onClick={() => startEdit(a)}
                    aria-label="Edit account"
                    className="text-muted-foreground text-[12px] shrink-0 px-1"
                  >
                    ✎
                  </button>
                </div>
              )}
            </div>
          ))}

          <div className="border-t border-border mt-1 pt-1 px-2">
            {creating ? (
              <div className="flex flex-col gap-1 py-1">
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Account name"
                  className="bg-background border border-border rounded-md text-foreground text-[13px] px-2 py-1 outline-none"
                  autoFocus
                />
                <input
                  type="number"
                  value={newBalance}
                  onChange={(e) => setNewBalance(e.target.value)}
                  placeholder="Starting balance (optional)"
                  className="bg-background border border-border rounded-md text-foreground text-[13px] px-2 py-1 outline-none"
                />
                <div className="flex gap-2 mt-1">
                  <button
                    onClick={saveNew}
                    className="flex-1 bg-primary text-primary-foreground text-[12px] tracking-[0.05em] rounded-md py-1"
                  >
                    CREATE
                  </button>
                  <button
                    onClick={() => setCreating(false)}
                    className="flex-1 border border-border text-muted-foreground text-[12px] tracking-[0.05em] rounded-md py-1"
                  >
                    CANCEL
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setCreating(true)}
                className="w-full text-left text-primary text-[13px] tracking-[0.05em] py-1"
              >
                + NEW ACCOUNT
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
