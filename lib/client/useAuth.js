"use client";

import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "@lib/client/supabase";

/**
 * Felles innloggingstilstand for /connect.
 *
 * AuthProvider legges i connect-layouten, så nav, sider og komponenter deler
 * ett oppslag mot /api/auth/whoami i stedet for at hver av dem gjør sitt eget.
 *
 * useAuth() gir { user, member, isAdmin, loading, refresh }.
 */
const AuthContext = createContext(null);

const SIGNED_OUT = { user: null, member: null, isAdmin: false, loading: false };

async function fetchWhoami(session) {
  if (!session?.user) return SIGNED_OUT;
  try {
    const resp = await fetch("/api/auth/whoami", {
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    const data = resp.ok ? await resp.json() : {};
    return {
      user: data.authUser || session.user,
      member: data.member || null,
      isAdmin: !!data.isAdmin,
      loading: false,
    };
  } catch (err) {
    console.error("Kunne ikke hente brukerinfo:", err);
    return { user: session.user, member: null, isAdmin: false, loading: false };
  }
}

export function AuthProvider({ children }) {
  const [state, setState] = useState({ ...SIGNED_OUT, loading: true });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    let currentUserId;

    const load = async (session) => {
      currentUserId = session?.user?.id ?? null;
      const next = await fetchWhoami(session);
      if (active) setState(next);
    };

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) throw error;
        return load(data.session);
      })
      .catch(async (error) => {
        // Typisk en utdatert sesjon i nettleseren. Rydd lokalt og behandle
        // brukeren som utlogget.
        console.warn("Ugyldig sesjon, logger ut lokalt:", error?.message);
        try {
          await supabase.auth.signOut({ scope: "local" });
        } catch {
          // sesjonen er uansett ubrukelig
        }
        load(null);
      });

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active || event === "INITIAL_SESSION") return;
      // Token-fornyelse for samme bruker endrer ikke hvem som er logget inn –
      // ikke hent alt på nytt (det nullstilte bl.a. skjemaet på rediger profil).
      const sameUser = session?.user?.id && session.user.id === currentUserId;
      if (sameUser && event !== "USER_UPDATED") return;
      // Ikke kall Supabase direkte inne i callbacken.
      setTimeout(() => active && load(session), 0);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [reloadKey]);

  /** Henter medlemsdata på nytt, f.eks. etter at profilen er lagret. */
  const refresh = useCallback(() => setReloadKey((k) => k + 1), []);
  const value = useMemo(() => ({ ...state, refresh }), [state, refresh]);

  return createElement(AuthContext.Provider, { value }, children);
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth må brukes innenfor <AuthProvider>.");
  return ctx;
}

/** fetch() som legger ved innlogget brukers token. */
export async function authFetch(url, options = {}) {
  const { data } = await supabase.auth.getSession();
  const headers = new Headers(options.headers || {});
  const token = data?.session?.access_token;
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(url, { ...options, headers });
}
