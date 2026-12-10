import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-page px-6 text-center text-ink">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber">
        404
      </p>
      <h1 className="mt-3 font-display text-5xl font-extrabold uppercase tracking-tight">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted">
        The project or page you requested is unavailable or has not been
        published.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center border border-amber bg-amber px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-page transition-colors hover:bg-amber-hover"
      >
        Back to portfolio
      </Link>
    </main>
  );
}
