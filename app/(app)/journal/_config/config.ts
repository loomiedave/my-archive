import { Trade } from "@/types/type";

export const HISTORY_FILTERS = [
  "all",
  "executed",
  "unexecuted",
  "win",
  "loss",
  "missed",
] as const;
export type HistoryFilter = (typeof HISTORY_FILTERS)[number];

export const PAIRS = [
  // Majors
  "EURUSD",
  "GBPUSD",
  "USDJPY",
  "USDCHF",
  "USDCAD",
  "AUDUSD",
  "NZDUSD",

  // Minors / Crosses
  "EURGBP",
  "EURJPY",
  "GBPJPY",
  "EURAUD",
  "EURCHF",
  "AUDJPY",
  "GBPCAD",

  // Indices
  "NAS100",
  "US30",
  "SPX500",
  "GER40",
  "UK100",

  // Metals
  "XAU/USD",
  "XAG/USD",

  // Oil
  "USOIL",

  // Crypto
  "BTCUSD",
  "ETHUSD",
  "SOLUSD",
  "XRPUSD",
  "LTCUSD",

  "DXY",

  "OTHER",
];

export const STRATEGIES = [
  "OB Retest",
  "FVG Fill",
  "Liquidity Sweep + Reversal",
  "BOS Continuation",
  "CHoCH Entry",
  "MSS + OB Combo",
  "Breaker Block",
  "Mitigation Block",
  "SIBI / BISI",
  "Premium / Discount Entry",
  "Supply / Demand",
  "Other",
];

export const OUTCOMES = ["win", "loss", "be", "missed"];

export const OUTCOME_LABEL: Record<string, string> = {
  win: "WIN ✓",
  loss: "LOSS ✗",
  be: "BREAKEVEN ~",
  missed: "MISSED",
};

export const empty: Trade = {
  pair: "EURUSD",
  direction: "LONG",
  outcome: "win",
  strategy: "",
  risk: null,
  result: null,
  rr_planned: null,
  rr_achieved: null,
  notes: "",
  lesson: "",
  mistake_tags: [],
  screenshot_url_2: null,
  executed: true,
  date: "",
};

export const MISTAKE_TAGS = [
  "Chased trade",
  "FOMO",
  "Early entry",
  "Late entry",
  "Broke rule",
  "Oversized position",
  "Emotional",
  "Took signal",
  "No confirmation",
];
