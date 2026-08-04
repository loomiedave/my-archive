import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { statsTrade } from "@/types/type";
import { useAccount } from "@/lib/context/AccountContext";

export function useTrades() {
  const [trades, setTrades] = useState<statsTrade[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const router = useRouter();
  const { selectedAccountId } = useAccount();

  const load = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login");
      return;
    }
    let query = supabase
      .from("trades")
      .select("*")
      .eq("user_id", user.id);
    if (selectedAccountId) {
      query = query.eq("account_id", selectedAccountId);
    }
    const { data } = await query;
    setTrades(data || []);
    setLoading(false);
  }, [supabase, router, selectedAccountId]);

  useEffect(() => {
    load();
  }, [load]);

  return { trades, loading };
}
