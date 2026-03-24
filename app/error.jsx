"use client";

const Error = ({ error, reset }) => (
  <section className="flex flex-col items-center justify-center min-h-[60vh] text-white text-center px-6">
    <h1 className="text-4xl font-bold mb-4">Noe gikk galt</h1>
    <p className="text-gray-300 mb-8">En uventet feil oppstod. Prøv igjen.</p>
    {process.env.NODE_ENV === "development" && error?.message && (
      <p className="text-red-400 text-sm mb-4 max-w-lg break-words">{error.message}</p>
    )}
    <button onClick={reset} className="black_btn bg-white text-black hover:bg-gray-200">
      Prøv igjen
    </button>
  </section>
);

export default Error;
