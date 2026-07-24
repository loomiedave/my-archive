"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Trade } from "@/types/type";
import { empty } from "./_config/config";
import {
  fetchTrades,
  insertTrade,
  updateTrade,
  deleteTrade,
  getToday,
} from "./_actions/trades";
import TradeCard from "./_components/TradeCard";
import TradeModal from "./_components/TradeModal";
import { groupByMonth } from "./_utils/tradeDisplay";

type ExecFilter = "all" | "executed" | "unexecuted";

export default function Journal() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<Trade>(empty);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<"today" | "history">("today");
  const [execFilter, setExecFilter] = useState<ExecFilter>("all");
  const router = useRouter();
  const [editingTrade, setEditingTrade] = useState<Trade | null>(null);

  const load = useCallback(async () => {
    const data = await fetchTrades();
    if (data === null) {
      router.push("/auth/login");
      return;
    }
    setTrades(data);
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  function handleEdit(trade: Trade) {
    setForm({ ...trade });
    setEditingTrade(trade);
    setShowModal(true);
  }

  async function saveTrade() {
    setSaving(true);
    const success = editingTrade?.id
      ? await updateTrade(editingTrade.id, form)
      : await insertTrade(form);
    if (!success) {
      alert("Failed to save — check console.");
      setSaving(false);
      return;
    }
    setShowModal(false);
    setForm(empty);
    setEditingTrade(null);
    setSaving(false);
    load();
  }

  async function handleDelete(id: string) {
    await deleteTrade(id);
    load();
  }

  function closeModal() {
    setShowModal(false);
    setForm(empty);
    setEditingTrade(null);
  }

  const today = getToday();
  const todayTrades = trades.filter((t) => t.date === today);
  const historyTradesRaw = trades.filter((t) => t.date !== today);

  const historyTrades = historyTradesRaw.filter((t) => {
    if (execFilter === "executed") return t.executed;
    if (execFilter === "unexecuted") return !t.executed;
    return true;
  });

  const historyGroups = groupByMonth(historyTrades);

  return (
    <div className="bg-background min-h-screen text-foreground w-full mt-2">
      {/* Tabs */}
      <div className="flex border-b border-border px-5">
        {(["today", "history"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`text-[14px] tracking-[0.12em] font-semibold px-3 pt-[10px] pb-[9px] bg-transparent border-none cursor-pointer border-b-2 ${
              tab === t
                ? "text-foreground border-primary"
                : "text-muted-foreground border-transparent"
            }`}
          >
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="px-5 pt-4 pb-[100px]">
        {tab === "today" && (
          <>
            {todayTrades.length === 0 && (
              <div className="text-muted-foreground text-xs py-3">
                No trades logged today.
              </div>
            )}
            {todayTrades.map((t) => (
              <TradeCard
                key={t.id}
                trade={t}
                onDelete={handleDelete}
                onEdit={handleEdit}
              />
            ))}
          </>
        )}

        {tab === "history" && (
          <>
            <div className="flex gap-2 mb-4">
              {(["all", "executed", "unexecuted"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setExecFilter(f)}
                  className={`text-[13px] px-3 py-[6px] rounded-md border cursor-pointer ${
                    execFilter === f
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-transparent text-muted-foreground border-border"
                  }`}
                >
                  {f.toUpperCase()}
                </button>
              ))}
            </div>

            {historyGroups.length === 0 && (
              <div className="text-muted-foreground text-xs py-3">No history yet.</div>
            )}

            {historyGroups.map((group) => (
              <div key={group.month} className="mb-5">
                <div className="text-[13px] tracking-[0.12em] text-muted-foreground/70 font-semibold mb-2">
                  {group.month.toUpperCase()}
                </div>
                {group.trades.map((t) => (
                  <TradeCard
                    key={t.id}
                    trade={t}
                    onDelete={handleDelete}
                    onEdit={handleEdit}
                  />
                ))}
              </div>
            ))}
          </>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => setShowModal(true)}
        className="fixed bottom-6 right-6 bg-primary border-none rounded-full w-[52px] h-[52px] text-2xl text-primary-foreground cursor-pointer shadow-[0_4px_20px_hsl(var(--primary)/0.4)] z-10"
      >
        +
      </button>

      {/* Modal */}
      {showModal && (
        <TradeModal
          form={form}
          setForm={setForm}
          saving={saving}
          editingTrade={editingTrade}
          onSave={saveTrade}
          onClose={closeModal}
        />
      )}
    </div>
  );
}
