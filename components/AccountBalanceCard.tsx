"use client";
import { useAccount } from "@/lib/context/AccountContext";

export function AccountBalanceCard() {
  const { accounts, selectedAccountId, balances, loading } = useAccount();
  if (loading || accounts.length === 0) return null;

  const selected = accounts.find((a) => a.id === selectedAccountId);
  const bal = selectedAccountId ? balances[selectedAccountId] : undefined;
  if (!selected) return null;

  return (
    <div className="mx-4 mt-3 sm:mx-5 sm:mt-4 px-4 py-3 rounded-lg border border-border bg-card flex items-center justify-between">
      <div>
        <div className="text-muted-foreground text-[11px] tracking-[0.1em]">
          {selected.name.toUpperCase()}
        </div>
        <div className="text-foreground text-[20px] font-semibold mt-[2px]">
          {bal?.current != null ? `$${bal.current.toFixed(2)}` : "—"}
        </div>
      </div>
      {bal?.starting ? (
        <div className="text-right">
          <div className="text-muted-foreground text-[11px] tracking-[0.1em]">STARTING</div>
          <div className="text-muted-foreground text-[13px] mt-[2px]">${bal.starting.toFixed(2)}</div>
        </div>
      ) : null}
    </div>
  );
}
