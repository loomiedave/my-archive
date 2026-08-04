"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Trade } from "@/types/type";
import { empty, HistoryFilter } from "./_config/config";
import {
  fetchTrades,
  insertTrade,
  updateTrade,
  deleteTrade,
} from "./_actions/trades";
import { filterTrades } from "./_utils/tradeDisplay";
import TradeCard from "./_components/TradeCard";
import HistoryFilterBar from "./_components/HFB";
import HistoryList from "./_components/HistoryList";
import { getToday } from "./_actions/trades";
import TradeModal from "./_components/TradeModal";
import { useAccount } from "@/lib/context/AccountContext";

export default function Journal() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<Trade>(empty);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<"today" | "history">("today");
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>("all");
  const router = useRouter();
  const [editingTrade, setEditingTrade] = useState<Trade | null>(null);
  const { selectedAccountId, refreshAccounts } = useAccount();

  const load = useCallback(async () => {
    const data = await fetchTrades(selectedAccountId);
    if (data === null) {
      router.push("/auth/login");
      return;
    }
    setTrades(data);
  }, [router, selectedAccountId]);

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
      const payload = { ...form, account_id: form.account_id || selectedAccountId };
      const success = editingTrade?.id
        ? await updateTrade(editingTrade.id, payload)
        : await insertTrade(payload);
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
    refreshAccounts();
  }

  async function handleDelete(id: string) {
    await deleteTrade(id);
    load();
    refreshAccounts();
  }

  function closeModal() {
    setShowModal(false);
    setForm(empty);
    setEditingTrade(null);
  }

  const today = getToday();
  const todayTrades = trades.filter((t) => t.date === today);
  const historyTrades = trades.filter((t) => t.date !== today);
  const filteredHistory = filterTrades(historyTrades, historyFilter);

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
            <HistoryFilterBar value={historyFilter} onChange={setHistoryFilter} />
            <HistoryList trades={filteredHistory} onDelete={handleDelete} onEdit={handleEdit} />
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
