"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { fetchAccounts, Account } from "@/app/(app)/documents/_actions/accounts";

type AccountContextType = {
  accounts: Account[];
  selectedAccountId: string | null;
  setSelectedAccountId: (id: string) => void;
  loading: boolean;
  refreshAccounts: () => Promise<void>;
};

const AccountContext = createContext<AccountContextType | null>(null);

export function AccountProvider({ children }: { children: React.ReactNode }) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedAccountId, setId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const data = await fetchAccounts();
    if (data) {
      setAccounts(data);
      const stored = localStorage.getItem("selectedAccountId");
      setId(data.find((a) => a.id === stored)?.id ?? data[0]?.id ?? null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function setSelectedAccountId(id: string) {
    setId(id);
    localStorage.setItem("selectedAccountId", id);
  }

  return (
    <AccountContext.Provider value={{ accounts, selectedAccountId, setSelectedAccountId, loading, refreshAccounts: load }}>
      {children}
    </AccountContext.Provider>
  );
}

export function useAccount() {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error("useAccount must be used within AccountProvider");
  return ctx;
}