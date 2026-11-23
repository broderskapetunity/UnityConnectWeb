"use client";

const ErrorState = ({ error, reset }) => (
  <section className="flex flex-col items-center justify-center min-h-[60vh] text-white text-center px-6">
    <h1 className="font-serif-display text-4xl mb-4">Noe gikk galt</h1>
    <p className="text-white/70 mb-8">Siden kunne ikke vises akkurat nå. Prøv igjen om litt.</p>
    {process.env.NODE_ENV === "development" && error?.message && (
      <p className="text-red-400 text-sm mb-4 max-w-lg break-words">{error.message}</p>
    )}
    <button type="button" onClick={reset} className="gold-btn">
      Prøv igjen
    </button>
  </section>
);

export default ErrorState;
