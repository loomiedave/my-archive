"use client";
import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { getFileUrl } from "../_actions/documents";

export function Thumb({ path }: { path: string }) {
  const [url, setUrl] = useState("");
  const image = /\.(jpe?g|png|gif|webp)$/i.test(path);
  useEffect(() => {
    if (image) getFileUrl(path).then((u) => setUrl(u ?? ""));
  }, [path, image]);

  return (
    <div className="w-12 h-12 shrink-0 rounded-lg bg-muted flex flex-col items-center justify-center overflow-hidden">
      {url ? <img src={url} alt="" className="w-full h-full object-cover" /> : (
        <>
          <FileText size={18} className="text-primary" />
          <span className="text-[9px] font-bold uppercase">{path.split(".").pop()?.slice(0, 4)}</span>
        </>
      )}
    </div>
  );
}
