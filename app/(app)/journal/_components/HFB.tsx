"use client";
import { HISTORY_FILTERS, HistoryFilter } from "../_config/config";

export default function HistoryFilterBar({
  value,
  onChange,
}: {
  value: HistoryFilter;
  onChange: (filter: HistoryFilter) => void;
}) {
  return (
    <div className="flex gap-2 mb-4 flex-wrap">
      {HISTORY_FILTERS.map((f) => (
        <button
          key={f}
          onClick={() => onChange(f)}
          className={`text-[13px] px-3 py-1 rounded-full border cursor-pointer ${
            value === f
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-transparent text-muted-foreground border-border"
          }`}
        >
          {f.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
