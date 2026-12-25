import { createClient } from "@/lib/supabase/client";

export type Account = {
  id: string;
  name: string;
  is_default: boolean;
  starting_balance: number;
};

export async function fetchAccounts(): Promise<Account[] | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("accounts")
    .select("id, name, is_default, starting_balance")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("fetchAccounts error:", error);
    return [];
  }
  return data;
}

export async function createAccount(name: string, starting_balance = 0): Promise<Account | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("accounts")
    .insert({ user_id: user.id, name, is_default: false, starting_balance: starting_balance })
    .select("id, name, is_default, starting_balance")
    .single();

  if (error) {
    console.error("createAccount error:", error);
    return null;
  }
  return data;
}

export async function updateAccount(
  id: string,
  updates: { name?: string; starting_balance?: number }
): Promise<Account | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("accounts")
    .update(updates)
    .eq("id", id)
    .select("id, name, is_default, starting_balance")
    .single();
  if (error) {
    console.error("updateAccount error:", error);
    return null;
  }
  return data;
}


export async function backfillOrphanedTrades(accountId: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const { error } = await supabase
    .from("trades")
    .update({ account_id: accountId })
    .eq("user_id", user.id)
    .is("account_id", null);
  if (error) console.error("backfillOrphanedTrades error:", error);
}
