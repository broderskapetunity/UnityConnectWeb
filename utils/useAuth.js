"use client";

import { useEffect, useState } from "react";
import { supabase } from "@utils/supabase";

/**
 * Klient-hook som holder styr på Supabase-sesjonen + tilhørende medlemsdata.
 *
 * Returnerer:
 *   - user:      Supabase auth-bruker, eller null hvis ikke innlogget
 *   - member:    medlemsdata (id, firstName, isAdmin, ...) eller null
 *   - isAdmin:   bool — true hvis medlemmet er admin (eller superadmin)
 *   - loading:   true mens første sesjonsoppslag pågår
 *
 * Hooken lytter på Supabase auth-state og henter på nytt fra /api/auth/whoami
 * hver gang sesjonen endres.
 */
export function useAuth() {
  const [user, setUser] = useState(null);
  const [member, setMember] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load(session) {
      if (!session?.user) {
        if (!cancelled) {
          setUser(null);
          setMember(null);
          setIsAdmin(false);
          setLoading(false);
        }
        return;
      }
      try {
        const resp = await fetch("/api/auth/whoami", {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        if (!cancelled && resp.ok) {
          const data = await resp.json();
          setUser(data.authUser || session.user);
          setMember(data.member || null);
          setIsAdmin(!!data.isAdmin);
        } else if (!cancelled) {
          setUser(session.user);
          setMember(null);
          setIsAdmin(false);
        }
      } catch (err) {
        console.error("useAuth whoami feil:", err);
        if (!cancelled) {
          setUser(session.user);
          setMember(null);
          setIsAdmin(false);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) throw error;
        return load(data.session);
      })
      .catch(async (error) => {
        // Skjer typisk når nettleseren har en utdatert sesjon (refresh token
        // er engangsbruk og kan være trukket tilbake). Rydd opp lokalt og
        // behandle brukeren som utlogget i stedet for å kaste feil i konsollen.
        console.warn("Ugyldig sesjon, logger ut lokalt:", error?.message);
        try {
          await supabase.auth.signOut({ scope: "local" });
        } catch {
          // Ignorer – sesjonen er uansett ubrukelig
        }
        load(null);
      });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      load(session);
    });

    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, []);

  return { user, member, isAdmin, loading };
}
