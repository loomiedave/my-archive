"use client";

import { useState, useEffect } from "react";
import { Trade } from "@/types/type";
import { OUTCOME_LABEL } from "../_config/config";
import { getSignedScreenshotUrl } from "../_actions/trades";
import {
  fmt,
  resultColorClass,
  outcomeColorClass,
  stripColorClass,
  formatShortDate,
  rSideLabel,
} from "../_utils/tradeDisplay";
import DeleteConfirmDialog from "./DCD";
import ImageZoomOverlay from "./IZO";

export default function TradeCard({
  trade,
  onDelete,
  onEdit,
}: {
  trade: Trade;
  onDelete: (id: string) => void;
  onEdit: (trade: Trade) => void;
}) {
  const [screenshotUrl, setScreenshotUrl] = useState<string | null>(null);
  const [screenshotUrl2, setScreenshotUrl2] = useState<string | null>(null);
  const [rowExpanded, setRowExpanded] = useState(false);
  const [zoomSrc, setZoomSrc] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (trade.screenshot_url) {
      getSignedScreenshotUrl(trade.screenshot_url).then((url) => {
        if (!cancelled) setScreenshotUrl(url);
      });
    } else {
      setScreenshotUrl(null);
    }
    return () => {
      cancelled = true;
    };
  }, [trade.screenshot_url]);

  useEffect(() => {
    let cancelled = false;
    if (trade.screenshot_url_2) {
      getSignedScreenshotUrl(trade.screenshot_url_2).then((url) => {
        if (!cancelled) setScreenshotUrl2(url);
      });
    } else {
      setScreenshotUrl2(null);
    }
    return () => {
      cancelled = true;
    };
  }, [trade.screenshot_url_2]);

  const rLabel = rSideLabel(trade);

  return (
    <div className="bg-card border border-border rounded-md overflow-hidden mb-2">
      {/* Collapsed row — tap to expand */}
      <button
        type="button"
        onClick={() => setRowExpanded((v) => !v)}
        className="w-full flex items-stretch text-left bg-transparent border-none cursor-pointer p-0"
      >
        <span className={`w-1 shrink-0 ${stripColorClass(trade.outcome)}`} />
        <span className="flex-1 min-w-0 flex justify-between items-center px-3 py-[10px] gap-2">
          <span className="min-w-0">
            <span className="flex items-baseline gap-[6px]">
              <span className="text-xs font-semibold text-card-foreground">
                {trade.pair}
              </span>
              <span className="text-[14px] text-muted-foreground">
                {trade.direction}
              </span>
              <span className={`text-[13px] font-semibold ${outcomeColorClass(trade.outcome)}`}>
                {OUTCOME_LABEL[trade.outcome]}
              </span>
            </span>
            <span className="block text-[14px] text-muted-foreground truncate mt-[2px]">
              {trade.strategy ? `${trade.strategy} · ${formatShortDate(trade.date)}` : formatShortDate(trade.date)}
            </span>
          </span>
          <span className="shrink-0 flex items-center gap-2">
            <span className="text-right">
              {trade.executed ? (
                trade.result != null && (
                  <span className={`block text-[15px] font-semibold ${resultColorClass(trade.result)}`}>
                    {fmt(trade.result)}
                  </span>
                )
              ) : (
                <span className="inline-block text-[11px] font-bold tracking-[0.08em] text-muted-foreground bg-muted px-2 py-[3px] rounded mb-[2px]">
                  UNEXECUTED
                </span>
              )}
              {rLabel && (
                <span className={`block text-[13px] ${outcomeColorClass(trade.outcome)}`}>
                  {rLabel}
                </span>
              )}
            </span>

            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className={`text-muted-foreground transition-transform ${rowExpanded ? "rotate-180" : ""}`}
            >
              <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </span>
      </button>

      {/* Expanded details */}
      {rowExpanded && (
        <div className="px-3 pb-3">
          {(screenshotUrl || screenshotUrl2) && (
            <div className="flex gap-2 mt-1">
              {screenshotUrl && (
                <img
                  src={screenshotUrl}
                  alt="Trade screenshot 1"
                  onClick={() => setZoomSrc(screenshotUrl)}
                  className="flex-1 rounded-md border border-border max-h-[200px] object-cover cursor-pointer"
                />
              )}
              {screenshotUrl2 && (
                <img
                  src={screenshotUrl2}
                  alt="Trade screenshot 2"
                  onClick={() => setZoomSrc(screenshotUrl2)}
                  className="flex-1 rounded-md border border-border max-h-[200px] object-cover cursor-pointer"
                />
              )}
            </div>
          )}

          {(trade.risk != null ||
            trade.rr_planned != null ||
            trade.rr_achieved != null) && (
            <div className="flex gap-4 mt-3 text-[14px] text-muted-foreground">
              {trade.risk != null && (
                <span>
                  RISK <span className="text-foreground">${trade.risk}</span>
                </span>
              )}
              {trade.rr_planned != null && (
                <span>
                  PLAN <span className="text-foreground">{trade.rr_planned}R</span>
                </span>
              )}
              {trade.rr_achieved != null && (
                <span>
                  GOT{" "}
                  <span
                    className={
                      trade.rr_achieved >= (trade.rr_planned || 0)
                        ? "text-success"
                        : "text-warning"
                    }
                  >
                    {trade.rr_achieved}R
                  </span>
                </span>
              )}
            </div>
          )}

          {trade.mistake_tags && trade.mistake_tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {trade.mistake_tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[12px] px-2 py-[3px] rounded-full bg-warning/15 text-warning border border-warning/30"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {trade.notes && (
            <div className="text-[15px] text-muted-foreground mt-3">{trade.notes}</div>
          )}

          {trade.lesson && (
            <div className="text-[15px] text-primary mt-3">
              <span className="text-muted-foreground/70 text-[13px] tracking-[0.1em] block mb-1">LESSON</span>
              {trade.lesson}
            </div>
          )}

          <div className="flex justify-between items-center mt-3">
            <span className="text-[14px] text-muted-foreground/70">
              {formatShortDate(trade.date)}
            </span>
            <div className="flex gap-3">
              <button
                onClick={() => onEdit(trade)}
                className="text-[14px] text-muted-foreground/70 bg-transparent border-none cursor-pointer p-0 hover:text-primary"
              >
                ✎ edit
              </button>
              {trade.id && (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="text-[14px] text-muted-foreground/70 bg-transparent border-none cursor-pointer p-0 hover:text-destructive"
                >
                  ✕ delete
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {zoomSrc && <ImageZoomOverlay src={zoomSrc} onClose={() => setZoomSrc(null)} />}

      {confirmDelete && (
        <DeleteConfirmDialog
          label={`${trade.pair} · ${formatShortDate(trade.date)}`}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            onDelete(trade.id!);
            setConfirmDelete(false);
          }}
        />
      )}
    </div>
  );
}
