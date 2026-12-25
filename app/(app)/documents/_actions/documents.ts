import { createClient } from "@/lib/supabase/client";

export type Doc = { id: string; name: string; note: string | null; date: string; file_path: string; expires: string | null; starred: boolean };

export async function fetchDocuments(folderId: string): Promise<Doc[]> {
  const { data, error } = await createClient()
    .from("documents")
    .select("*")
    .eq("account_id", folderId)
    .order("date", { ascending: false });
  if (error) console.error(error);
  return data ?? [];
}

export async function addDocument(folderId: string, form: FormData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const file = form.get("file") as File;
  if (!user) return false;

  const path = `${user.id}/${crypto.randomUUID()}.${file.name.split(".").pop()}`;
  const upload = await supabase.storage.from("documents").upload(path, file);
  if (upload.error) return false;

  const { error } = await supabase.from("documents").insert({
    user_id: user.id,
    account_id: folderId,
    name: form.get("name"),
    date: form.get("date"),
    note: form.get("note"),
    file_path: path,
    expires: form.get("expires") || null,
  });
  if (error) await supabase.storage.from("documents").remove([path]);
  return !error;
}

export async function getFileUrl(path: string) {
  const { data } = await createClient().storage.from("documents").createSignedUrl(path, 60 * 5);
  return data?.signedUrl;
}

export async function deleteDocument(doc: Doc) {
  const supabase = createClient();
  const { error } = await supabase.storage.from("documents").remove([doc.file_path]);
  if (error) return false;
  return !(await supabase.from("documents").delete().eq("id", doc.id)).error;
}