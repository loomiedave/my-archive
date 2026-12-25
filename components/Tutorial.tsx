"use client";
import { useEffect, useState } from "react";
import { CircleHelp, FolderPlus, Lock, Star, Upload, Wallet } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const STEPS = [
  { Icon: CircleHelp, title: "Welcome to My Archive", text: "Keep your important papers and track your money in one place." },
  { Icon: FolderPlus, title: "1. Make a folder", text: "Tap Documents, then New folder. Example: School." },
  { Icon: Upload, title: "2. Save a paper", text: "Tap a folder, then Add document. Choose a file or take a photo. Tap Save." },
  { Icon: Star, title: "3. Find it fast", text: "Search on Home. Tap the star on a paper to keep it on Home." },
  { Icon: Wallet, title: "4. Track money", text: "Tap Money. Type what it is for and how much. Choose in or out. Tap Add." },
  { Icon: Lock, title: "5. Lock the app", text: "On Home, tap PIN lock. Enter your PIN two times." },
];

export function Tutorial() {
  const [step, setStep] = useState<number | null>(null);
  const [key, setKey] = useState("");

  useEffect(() => {
    createClient().auth.getUser().then(({ data }) => {
      const k = `tour:${data.user?.id}`;
      setKey(k);
      if (!localStorage.getItem(k)) setStep(0);
    });
  }, []);

  function close() {
    localStorage.setItem(key, "seen");
    setStep(null);
  }

  const current = step === null ? null : STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <>
      <button onClick={() => setStep(0)} className="mx-auto flex items-center gap-2 text-sm text-muted-foreground py-2">
        <CircleHelp size={14} /> How to use
      </button>
      {current && step !== null && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-5">
          <div className="panel w-full max-w-sm text-center space-y-4 p-6">
            <current.Icon size={44} className="mx-auto text-primary" />
            <h2 className="text-lg font-bold">{current.title}</h2>
            <p className="text-sm text-muted-foreground">{current.text}</p>
            <p className="text-xs text-muted-foreground">{step + 1} of {STEPS.length}</p>
            <button onClick={() => (last ? close() : setStep(step + 1))} className="w-full bg-primary text-primary-foreground rounded-xl py-3 font-semibold">
              {last ? "Start" : "Next"}
            </button>
            <div className="flex justify-between text-sm text-muted-foreground">
              <button onClick={() => setStep(step - 1)} disabled={step === 0} className="disabled:invisible py-1">Back</button>
              <button onClick={close} className="py-1">Skip</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
