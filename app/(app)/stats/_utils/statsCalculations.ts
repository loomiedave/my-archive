import { statsTrade } from "@/types/type";

export const fmt = (v: number) => `${v >= 0 ? "+" : "-"}$${Math.abs(v).toFixed(2)}`;
export const pnlColorClass = (v: number) => (v >= 0 ? "text-success" : "text-destructive");

function weekKey(d: string) {
  const dt = new Date(d + "T12:00:00");
  const day = dt.getDay() || 7;
  dt.setDate(dt.getDate() - day + 1);
  return dt.toISOString().slice(0, 10);
}

export interface PairOrStrategyStats {
  w: number;
  l: number;
  pnl: number;
}

export interface MistakeCount {
  tag: string;
  count: number;
}

export interface TradeStats {
  // Accuracy — "can I read a setup?" — includes executed + unexecuted
  traded: statsTrade[];
  setupAccuracy: number | null;
  unexecutedCount: number;

  // Money — "am I making money?" — executed only
  executedTraded: statsTrade[];
  wins: statsTrade[];
  losses: statsTrade[];
  winRate: number | null;
  totalPnl: number;
  hasResults: boolean;
  avgWin: number | null;
  avgLoss: number | null;
  weeks: string[];
  weekMap: Record<string, number>;
  months: string[];
  monthMap: Record<string, number>;
  pairMap: Record<string, PairOrStrategyStats>;
  stratMap: Record<string, PairOrStrategyStats>;

  missedCount: number;

  // Mistakes — every trade counts, executed or not, win or loss
  mistakeCounts: MistakeCount[];
}

export function computeStats(trades: statsTrade[]): TradeStats {
  // --- Accuracy pool: every real setup, executed or not, excluding "missed" outcome ---
  const traded = trades.filter((t) => t.outcome !== "missed");
  const accurateCalls = traded.filter((t) => t.outcome === "win").length;
  const setupAccuracy = traded.length
    ? Math.round((accurateCalls / traded.length) * 100)
    : null;
  const unexecutedCount = traded.filter((t) => t.executed === false).length;

  // --- Money pool: executed only, everything below this line is $ ---
  const executedTraded = traded.filter((t) => t.executed !== false);
  const wins = executedTraded.filter((t) => t.outcome === "win");
  const losses = executedTraded.filter((t) => t.outcome === "loss");
  const missedCount = trades.filter((t) => t.outcome === "missed").length;

  const winRate = executedTraded.length
    ? Math.round((wins.length / executedTraded.length) * 100)
    : null;

  const withResult = executedTraded.filter((t) => t.result != null);
  const totalPnl = withResult.reduce((s, t) => s + (t.result || 0), 0);

  const winsWithResult = wins.filter((t) => t.result != null);
  const avgWin = winsWithResult.length
    ? winsWithResult.reduce((s, t) => s + (t.result || 0), 0) / winsWithResult.length
    : null;

  const lossesWithResult = losses.filter((t) => t.result != null);
  const avgLoss = lossesWithResult.length
    ? lossesWithResult.reduce((s, t) => s + (t.result || 0), 0) / lossesWithResult.length
    : null;

  // Weekly
  const weekMap: Record<string, number> = {};
  withResult.forEach((t) => {
    const k = weekKey(t.date);
    weekMap[k] = (weekMap[k] || 0) + (t.result || 0);
  });
  const weeks = Object.keys(weekMap)
    .sort((a, b) => b.localeCompare(a))
    .slice(0, 8);

  // Monthly
  const monthMap: Record<string, number> = {};
  withResult.forEach((t) => {
    const k = t.date.slice(0, 7);
    monthMap[k] = (monthMap[k] || 0) + (t.result || 0);
  });
  const months = Object.keys(monthMap).sort((a, b) => b.localeCompare(a));

  // By pair
  const pairMap: Record<string, PairOrStrategyStats> = {};
  executedTraded.forEach((t) => {
    if (!pairMap[t.pair]) pairMap[t.pair] = { w: 0, l: 0, pnl: 0 };
    if (t.outcome === "win") pairMap[t.pair].w++;
    if (t.outcome === "loss") pairMap[t.pair].l++;
    if (t.result != null) pairMap[t.pair].pnl += t.result;
  });

  // By strategy
  const stratMap: Record<string, PairOrStrategyStats> = {};
  executedTraded.forEach((t) => {
    if (!t.strategy) return;
    if (!stratMap[t.strategy]) stratMap[t.strategy] = { w: 0, l: 0, pnl: 0 };
    if (t.outcome === "win") stratMap[t.strategy].w++;
    if (t.outcome === "loss") stratMap[t.strategy].l++;
    if (t.result != null) stratMap[t.strategy].pnl += t.result;
  });

  // Mistake tally — every trade counts, regardless of outcome or execution,
  // so wins that were still mistakes get caught too.
  const mistakeMap: Record<string, number> = {};
  trades.forEach((t) => {
    (t.mistake_tags ?? []).forEach((tag) => {
      mistakeMap[tag] = (mistakeMap[tag] || 0) + 1;
    });
  });
  const mistakeCounts: MistakeCount[] = Object.entries(mistakeMap)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count);

  return {
    traded,
    setupAccuracy,
    unexecutedCount,
    executedTraded,
    wins,
    losses,
    winRate,
    totalPnl,
    hasResults: withResult.length > 0,
    avgWin,
    avgLoss,
    weeks,
    weekMap,
    months,
    monthMap,
    pairMap,
    stratMap,
    missedCount,
    mistakeCounts,
  };
}
