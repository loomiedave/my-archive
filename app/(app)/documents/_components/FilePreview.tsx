"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, FileText } from "lucide-react";

export function FilePreview({ file }: { file: File }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  const size = file.size > 1048576 ? `${(file.size / 1048576).toFixed(1)} MB` : `${Math.ceil(file.size / 1024)} KB`;

  return (
    <div className="border border-success rounded-xl p-3 space-y-2">
      {file.type.startsWith("image/") && url
        ? <img src={url} alt="Selected" className="w-full max-h-56 object-contain rounded-lg bg-muted" />
        : <FileText size={48} className="mx-auto text-primary" />}
      <div className="flex items-center gap-2 text-sm min-w-0">
        <CheckCircle2 size={16} className="text-success shrink-0" />
        <span className="truncate">{file.name}</span>
        <span className="ml-auto shrink-0 text-xs text-muted-foreground">{size}</span>
      </div>
      <p className="text-xs text-muted-foreground">Ready. Tap Save to upload.</p>
    </div>
  );
}
