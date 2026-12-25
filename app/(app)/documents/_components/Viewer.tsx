"use client";
import { useEffect, useState } from "react";
import { FileText, X } from "lucide-react";
import { getFileUrl, Doc } from "../_actions/documents";

export function Viewer({ doc, onClose }: { doc: Doc; onClose: () => void }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    getFileUrl(doc.file_path).then(setUrl);
  }, [doc]);
  const image = /\.(jpe?g|png|gif|webp)$/i.test(doc.file_path);

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col p-4 gap-3" style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 1rem)" }}>
      <div className="flex justify-between items-center gap-3">
        <span className="font-semibold truncate">{doc.name}</span>
        <button onClick={onClose} aria-label="Close" className="p-2"><X /></button>
      </div>
      <div className="flex-1 min-h-0 flex items-center justify-center">
        {image && url ? <img src={url} alt={doc.name} className="max-h-full max-w-full object-contain" /> : <FileText size={64} className="text-primary" />}
      </div>
      {url && <a href={url} target="_blank" rel="noreferrer" className="text-center bg-primary text-primary-foreground rounded-xl py-3 font-semibold">Open file</a>}
    </div>
  );
}
