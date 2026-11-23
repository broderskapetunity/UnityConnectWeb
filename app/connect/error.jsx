"use client";

import ErrorState from "@components/ErrorState";

export default function ConnectError({ error, reset }) {
  return <ErrorState error={error} reset={reset} />;
}
