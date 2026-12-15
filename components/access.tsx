"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { LockKeyhole, X } from "lucide-react";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const configured = Boolean(url && key);
type Account = {
  db: SupabaseClient | null;
  user: User | null;
  open: () => void;
  state: "offline" | "loading" | "guest" | "member" | "denied" | "error";
};
const Context = createContext<Account | null>(null);
export function useAccess() {
  const value = useContext(Context);
  if (!value) throw new Error("Missing access provider");
  return value;
}

let client: SupabaseClient | undefined;
export function Access({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<SupabaseClient | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [state, setState] = useState<Account["state"]>(configured ? "loading" : "offline");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  function open() {
    setMessage("");
    dialog.current?.showModal();
  }

  useEffect(() => {
    if (!url || !key) return;
    let disposed = false;
    let sequence = 0;
    let unsubscribe: (() => void) | undefined;
    const authError = new URLSearchParams(location.hash.slice(1)).has("error");
    import("@supabase/supabase-js").then(({ createClient }) => {
      if (disposed) return;
      const supabase = client ??= createClient(url, key);
      setDb(supabase);
      const { data } = supabase.auth.onAuthStateChange((event, session) => {
        const check = ++sequence;
        const who = session?.user ?? null;
        setUser(who);
        if (!who) {
          setState("guest");
          if (authError && event === "INITIAL_SESSION") {
            setMessage("That link could not be used. Request a new link below.");
            dialog.current?.showModal();
          }
          return;
        }
        if (event !== "TOKEN_REFRESHED") setState("loading");
        // Leave the auth callback before making another authenticated request.
        setTimeout(async () => {
          if (disposed || check !== sequence) return;
          const { data: member, error } = await supabase.from("discussion_members")
            .select("id").eq("id", who.id).eq("active", true).maybeSingle();
          if (!disposed && check === sequence) setState(error ? "error" : member ? "member" : "denied");
        }, 0);
      });
      unsubscribe = () => data.subscription.unsubscribe();
    }).catch(() => { if (!disposed) setState("error"); });
    return () => { disposed = true; unsubscribe?.(); };
  }, []);

  async function signIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!db || sending) return;
    const email = String(new FormData(e.currentTarget).get("email")).trim();
    setSending(true);
    setMessage("");
    const { error } = await db.auth.signInWithOtp({
      email, options: { shouldCreateUser: false, emailRedirectTo: location.origin + location.pathname },
    });
    setSending(false);
    setMessage(error && (error.status === 429 || !error.status || error.status >= 500)
      ? "Couldn’t send a link right now. Please wait a minute and try again."
      : "If this address has an invitation, check your email for a sign-in link.");
  }

  async function signOut() {
    const { error } = await db!.auth.signOut({ scope: "local" });
    if (error) setMessage("Couldn’t sign out. Check your connection and retry.");
    else dialog.current?.close();
  }

  return (
    <Context.Provider value={{ db, user, state, open }}>
      {children}
      <dialog ref={dialog} aria-labelledby="account-title">
        <button className="close" aria-label="Close" onClick={() => dialog.current?.close()}><X size={20}/></button>
        <LockKeyhole size={24} color="var(--blue)" />
        <h2 id="account-title">{user ? "Your account" : "Member sign-in"}</h2>
        {state === "offline" && <p>Reading and saving studies are open to everyone. Member sign-in and private discussions aren’t connected on this site yet.</p>}
        {state === "error" && <p>We couldn’t check discussion access. Refresh the page to retry.</p>}
        {state === "loading" && <p>Checking access…</p>}
        {user ? <>
          <p>{user.email}</p>
          {state === "denied" && <p>Ask the site owner for discussion access.</p>}
          <button className="outline" onClick={signOut}>Sign out</button>
        </> : state === "guest" && <>
          <p>Use your invited email address for a link to private discussions.</p>
          <form onSubmit={signIn}>
            <label htmlFor="email">Email address</label>
            <input id="email" type="email" name="email" autoComplete="email" required/>
            <button className="primary" type="submit" disabled={sending}>{sending ? "Sending…" : "Send sign-in link"}</button>
          </form>
        </>}
        {message && <p role="status">{message}</p>}
      </dialog>
    </Context.Provider>
  );
}
