import { createClient } from "@/lib/supabase/client";

export type Entry = { id: string; title: string; amount: number; type: "in" | "out"; date: string; category: string | null };

export async function fetchEntries(): Promise<Entry[]> {
  const { data, error } = await createClient().from("money").select("*").order("date", { ascending: false });
  if (error) console.error(error);
  return data ?? [];
}

export async function addEntry(form: FormData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  const { error } = await supabase.from("money").insert({
    user_id: user.id,
    title: form.get("title"),
    amount: Number(form.get("amount")),
    type: form.get("type"),
    category: form.get("category"),
    date: form.get("date"),
  });
  return !error;
}

export async function deleteEntry(id: string) {
  return !(await createClient().from("money").delete().eq("id", id)).error;
}export const formatMoney = (n: number) => `${n.toLocaleString("en-GB")} GHS`;
