"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { useState } from "react";
import { BrandName } from "../BrandName";

export function AdminLoginForm({
  authConfigured,
}: {
  authConfigured: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        setSubmitting(false);
        return;
      }

      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-page px-5 py-12 text-ink">
      <div className="w-full max-w-md border border-rule bg-panel p-7 sm:p-8">
        <div className="flex items-center justify-between border-b border-rule pb-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-amber">
              Private admin
            </p>
            <h1 className="mt-1 text-xl font-semibold text-ink">
              <BrandName name="Oussama 莫泰" />
            </h1>
          </div>
          <div className="flex h-10 w-10 items-center justify-center border border-rule bg-page text-amber">
            <Lock className="h-4 w-4" aria-hidden="true" />
          </div>
        </div>

        {!authConfigured && (
          <div
            role="alert"
            className="mt-5 border border-amber/50 bg-deep-amber/30 p-4 text-xs leading-relaxed text-ink"
          >
            Admin credentials are not configured in environment variables yet.
            Set <code className="font-mono">ADMIN_ALLOWED_EMAILS</code>,{" "}
            <code className="font-mono">ADMIN_SESSION_SECRET</code>, and{" "}
            <code className="font-mono">ADMIN_PASSWORD_HASH</code> in{" "}
            <code className="font-mono">.env.local</code>, then restart the
            server.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
            >
              Owner email
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="oussamamth94@gmail.com"
              className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
            >
              Password
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="border border-red-500/40 bg-red-950/40 px-3.5 py-2.5 text-xs text-red-200"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full border border-amber bg-amber px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-page transition-colors hover:bg-amber-hover disabled:opacity-60"
          >
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <div className="mt-6 border-t border-rule pt-4 text-center">
          <Link
            href="/"
            className="text-xs text-muted transition-colors hover:text-amber"
          >
            ← Return to public portfolio
          </Link>
        </div>
      </div>
    </main>
  );
}
