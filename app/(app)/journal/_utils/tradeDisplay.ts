import { Trade } from "@/types/type";
import { HistoryFilter } from "../_config/config";

export const fmt = (v: number) =>
  v >= 0 ? `+$${v.toFixed(2)}` : `-$${Math.abs(v).toFixed(2)}`;

export const resultColorClass = (v: number) =>
  v > 0 ? "text-success" : v < 0 ? "text-destructive" : "text-warning";

const OUTCOME_TEXT_CLASS: Record<string, string> = {
  win: "text-success",
  loss: "text-destructive",
  be: "text-warning",
  missed: "text-muted-foreground",
};

const OUTCOME_STRIP_CLASS: Record<string, string> = {
  win: "bg-success",
  loss: "bg-destructive",
  be: "bg-warning",
  missed: "bg-muted",
};

export function outcomeColorClass(outcome: string) {
  return OUTCOME_TEXT_CLASS[outcome] ?? "text-muted-foreground";
}

export function stripColorClass(outcome: string) {
  return OUTCOME_STRIP_CLASS[outcome] ?? "bg-muted";
}

export function formatShortDate(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", { day: "numeric", month: "short" });
}

export function rSideLabel(trade: Trade): string | null {
  if (trade.outcome === "be") return "BE";
  if (trade.rr_achieved != null) {
    return `${trade.rr_achieved}R`;
  }
  return null;
}

export function formatMonthLabel(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  if (isNaN(d.getTime())) return "Unknown";
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export function filterTrades(trades: Trade[], filter: HistoryFilter): Trade[] {
  switch (filter) {
    case "executed":
      return trades.filter((t) => t.executed !== false && t.outcome !== "missed");
    case "unexecuted":
      return trades.filter((t) => t.executed === false && t.outcome !== "missed");
    case "win":
      return trades.filter((t) => t.outcome === "win");
    case "loss":
      return trades.filter((t) => t.outcome === "loss");
    case "missed":
      return trades.filter((t) => t.outcome === "missed");
    default:
      return trades;
  }
}

export function groupByMonth(trades: Trade[]): { month: string; trades: Trade[] }[] {
  const groups = new Map<string, Trade[]>();
  for (const t of trades) {
    const key = formatMonthLabel(t.date);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(t);
  }
  return Array.from(groups.entries()).map(([month, trades]) => ({ month, trades }));
}
