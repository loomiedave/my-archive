"use client";
import { Trade } from "@/types/type";
import { groupByMonth } from "../_utils/tradeDisplay";
import TradeCard from "./TradeCard";

export default function HistoryList({
  trades,
  onDelete,
  onEdit,
}: {
  trades: Trade[];
  onDelete: (id: string) => void;
  onEdit: (trade: Trade) => void;
}) {
  const monthGroups = groupByMonth(trades);

  if (monthGroups.length === 0) {
    return <div className="text-muted-foreground text-xs py-3">No history yet.</div>;
  }

  return (
    <>
      {monthGroups.map(({ month, trades }) => (
        <div key={month} className="mb-5">
          <div className="text-[13px] tracking-[0.12em] text-muted-foreground/70 font-semibold mb-2">
            {month.toUpperCase()}
          </div>
          {trades.map((t) => (
            <TradeCard key={t.id} trade={t} onDelete={onDelete} onEdit={onEdit} />
          ))}
        </div>
      ))}
    </>
  );
}
