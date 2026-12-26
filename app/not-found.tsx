export default function NotFound() {
  return (
    <main className="relative grid min-h-svh place-items-center bg-[radial-gradient(ellipse_at_85%_35%,#35121c,transparent_55%)] px-6">
      <div aria-hidden="true" className="circuit-grid pointer-events-none absolute inset-0"/>
      <div className="relative max-w-xl">
        <div className="font-mono text-sm uppercase tracking-widest text-accent">Salman Faris / 404</div>
        <h1 className="mt-5 text-6xl font-bold tracking-tight">Page not found<span className="text-accent">.</span></h1>
        <p className="mt-4 text-lg text-muted">The address may have changed. You can still browse my work or get in touch.</p>
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <a className="rounded-lg bg-accent px-5 py-3 font-semibold text-page hover:bg-[#ff6974] hover:text-page" href="/">Back home</a>
          <a href="/#projects">View projects ↗</a>
          <a href="/#contact">Contact ↗</a>
        </div>
      </div>
    </main>
  );
}
