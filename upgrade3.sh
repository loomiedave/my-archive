#!/usr/bin/env bash
set -e
F="app/(app)/documents/_components/FolderCards.tsx"
[ -f "$F" ] || { echo "Run this inside my-archive"; exit 1; }
grep -q deleteFolder "$F" || sed -i \
 -e 's/import { Folder, FolderPlus } from "lucide-react";/import { Folder, FolderPlus, Trash2 } from "lucide-react";\nimport { createClient } from "@\/lib\/supabase\/client";/' \
 -e 's#^  return (#  async function deleteFolder() {\n    const folder = accounts.find((a) => a.id === selectedAccountId);\n    if (!folder || !confirm(`Delete "${folder.name}" and ALL the documents inside it? You cannot undo this.`)) return;\n    const supabase = createClient();\n    const { data, error } = await supabase.from("documents").select("file_path").eq("account_id", folder.id);\n    if (error) return alert("Could not delete folder.");\n    if (data.length) {\n      const removed = await supabase.storage.from("documents").remove(data.map((d) => d.file_path));\n      if (removed.error) return alert("Could not delete the files.");\n    }\n    const result = await supabase.from("accounts").delete().eq("id", folder.id);\n    if (result.error) return alert("Could not delete folder.");\n    await refreshAccounts();\n  }\n\n&#' \
 -e 's#^    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">#    <div className="space-y-2">\n&#' \
 -e 's#^  );$#      <button onClick={deleteFolder} className="ml-auto flex items-center gap-1 text-xs text-destructive py-2">\n        <Trash2 size={14} /> Delete selected folder\n      </button>\n    </div>\n&#' "$F"
echo "Done."
