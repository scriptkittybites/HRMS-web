export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-16 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.28em] text-gold mb-4">
        Milestone 1 Foundation Ready
      </p>
      <h1 className="font-serif text-4xl sm:text-6xl font-medium tracking-tight text-ink mb-4">
        The Aurelia — Luxury HRMS
      </h1>
      <p className="max-w-xl text-sm sm:text-base text-muted">
        Architecture, PostgreSQL schema, semantic theme tokens, and Supabase
        clients are initialized. Milestone 2 will introduce the Interactive 3D
        Hotel Corridor and live BDT booking flow.
      </p>
    </main>
  );
}
