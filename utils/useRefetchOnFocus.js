"use client";

import { useEffect, useRef } from "react";

/**
 * Kaller `refetch` når fanen/vinduet får fokus igjen, slik at klientsidelister
 * ikke blir stående med utdaterte data (f.eks. medlemmer som er slettet i
 * mellomtiden). Lytter på både "focus" og "visibilitychange" (sistnevnte
 * trengs på mobil), og venter minst `minIntervalMs` mellom hver henting så
 * hyppig veksling mellom vinduer ikke utløser en strøm av kall.
 */
export function useRefetchOnFocus(refetch, minIntervalMs = 30_000) {
  const refetchRef = useRef(refetch);
  refetchRef.current = refetch;
  const lastRunRef = useRef(Date.now());

  useEffect(() => {
    const maybeRefetch = () => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastRunRef.current < minIntervalMs) return;
      lastRunRef.current = Date.now();
      refetchRef.current();
    };
    window.addEventListener("focus", maybeRefetch);
    document.addEventListener("visibilitychange", maybeRefetch);
    return () => {
      window.removeEventListener("focus", maybeRefetch);
      document.removeEventListener("visibilitychange", maybeRefetch);
    };
  }, [minIntervalMs]);
}
