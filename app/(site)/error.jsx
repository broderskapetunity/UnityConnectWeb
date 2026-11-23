"use client";

import ErrorState from "@components/ErrorState";

export default function SiteError({ error, reset }) {
  return <ErrorState error={error} reset={reset} />;
}
