"use client";

const Error = ({ error, reset }) => (
  <section className="flex flex-col items-center justify-center min-h-[60vh] text-white text-center px-6">
    <h1 className="italic-serif text-5xl mb-4">Noe gikk galt</h1>
    <p className="text-white/65 mb-8">En uventet feil oppstod. Prøv igjen.</p>
    {process.env.NODE_ENV === "development" && error?.message && (
      <p className="text-red-400 text-sm mb-4 max-w-lg break-words">{error.message}</p>
    )}
    <button onClick={reset} className="gold-btn">
      Prøv igjen
    </button>
  </section>
);

export default Error;
