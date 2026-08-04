"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { fetchAccounts, Account } from "@/app/(app)/journal/_actions/accounts";
import { createClient } from "@/lib/supabase/client";

type Balances = Record<string, { starting: number; current: number | null }>;

type AccountContextType = {
  accounts: Account[];
  selectedAccountId: string | null;
  setSelectedAccountId: (id: string) => void;
  loading: boolean;
  refreshAccounts: () => Promise<void>;
  balances: Balances;
};

const AccountContext = createContext<AccountContextType | null>(null);

export function AccountProvider({ children }: { children: React.ReactNode }) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedAccountId, setSelectedAccountIdState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [balances, setBalances] = useState<Balances>({});

  const load = useCallback(async () => {
    const data = await fetchAccounts();
    if (data) {
      setAccounts(data);
      const stored = localStorage.getItem("selectedAccountId");
      const validStored = data.find((a) => a.id === stored);
      const fallback = data.find((a) => a.is_default) ?? data[0];
      setSelectedAccountIdState(validStored ? stored! : fallback?.id ?? null);

      const supabase = createClient();
      const { data: trades } = await supabase.from("trades").select("account_id, result");
      const pnlByAccount: Record<string, number> = {};
      (trades ?? []).forEach((t) => {
        if (t.account_id && t.result != null) {
          pnlByAccount[t.account_id] = (pnlByAccount[t.account_id] || 0) + t.result;
        }
      });
      const nextBalances: Balances = {};
      data.forEach((a) => {
        nextBalances[a.id] = {
          starting: a.starting_balance,
          current: a.starting_balance ? a.starting_balance + (pnlByAccount[a.id] || 0) : null,
        };
      });
      setBalances(nextBalances);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function setSelectedAccountId(id: string) {
    setSelectedAccountIdState(id);
    localStorage.setItem("selectedAccountId", id);
  }

  return (
    <AccountContext.Provider
      value={{ accounts, selectedAccountId, setSelectedAccountId, loading, refreshAccounts: load, balances }}
    >
      {children}
    </AccountContext.Provider>
  );
}

export function useAccount() {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error("useAccount must be used within AccountProvider");
  return ctx;
}
