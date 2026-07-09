const Loading = () => (
  <section className="flex items-center justify-center min-h-[60vh]">
    <div
      role="status"
      aria-label="Laster inn"
      className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"
    />
  </section>
);

export default Loading;
