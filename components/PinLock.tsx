"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

// A screen lock for this device only. It does not encrypt the data.
async function hash(text: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function PinLock({ children }: { children: React.ReactNode }) {
  const [key, setKey] = useState("");
  const [mode, setMode] = useState<"checking" | "open" | "locked" | "set" | "remove">("checking");
  const [pin, setPin] = useState("");
  const [first, setFirst] = useState("");
  const [tries, setTries] = useState(0);
  const [message, setMessage] = useState("");

  useEffect(() => {
    createClient().auth.getUser().then(({ data }) => {
      const k = `pin:${data.user?.id}`;
      setKey(k);
      setMode(localStorage.getItem(k) ? "locked" : "open");
    });
  }, []);

  useEffect(() => {
    if (!key) return;
    let hiddenAt = 0;
    const onHide = () => {
      if (document.hidden) hiddenAt = Date.now();
      else if (hiddenAt && Date.now() - hiddenAt > 60_000 && localStorage.getItem(key)) setMode("locked");
    };
    const onSetup = () => setMode(localStorage.getItem(key) ? "remove" : "set");
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pin-setup", onSetup);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pin-setup", onSetup);
    };
  }, [key]);

  function done() {
    setPin("");
    setFirst("");
    setMessage("");
    setTries(0);
    setMode("open");
  }

  async function signOut() {
    localStorage.removeItem(key);
    await createClient().auth.signOut();
    window.location.assign("/auth/login");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const value = await hash(key + pin);
    if (mode === "set") {
      if (!first || pin !== first) {
        setMessage(first ? "PINs did not match. Start again." : "");
        setFirst(first ? "" : pin);
        setPin("");
        return;
      }
      localStorage.setItem(key, value);
    }
    else if (value !== localStorage.getItem(key)) {
      setPin("");
      setMessage("Wrong PIN");
      setTries(tries + 1);
      if (tries >= 4) await signOut();
      return;
    } else if (mode === "remove") localStorage.removeItem(key);
    done();
  }

  const title = { set: "Choose a PIN", remove: "Enter your PIN to remove it", locked: "Enter your PIN" };

  return (
    <>
      <div className={mode === "open" ? "" : "hidden"}>{children}</div>
      {mode !== "open" && mode !== "checking" && (
        <form onSubmit={submit} className="min-h-screen flex flex-col items-center justify-center gap-4 p-6">
          <img src="/logo192.png" alt="" className="w-20 h-20 rounded-2xl" />
          <h1 className="font-bold">{mode === "set" && first ? "Enter the PIN again" : title[mode]}</h1>
          <input autoFocus type="password" inputMode="numeric" pattern="[0-9]{4,6}" title="4 to 6 numbers" required value={pin} onChange={(e) => setPin(e.target.value)} className="w-48 text-center tracking-[0.5em] bg-card border border-border rounded-xl" />
          <p className="text-sm text-destructive h-5">{message}</p>
          <button className="w-48 bg-primary text-primary-foreground rounded-xl py-3 font-semibold">OK</button>
          {mode === "locked"
            ? <button type="button" onClick={signOut} className="text-sm text-muted-foreground">Forgot PIN? Sign out</button>
            : <button type="button" onClick={done} className="text-sm text-muted-foreground">Cancel</button>}
        </form>
      )}
    </>
  );
}
