"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { useEffect, useState } from "react";
import {
  BRAND_NAME,
  getMessages,
  localeToSlug,
  type AppLocale,
} from "@/lib/i18n";
import { BrandName } from "../BrandName";
import { LanguageSwitcher } from "../LanguageSwitcher";

export function AdminLoginForm({
  authConfigured,
  initialLocale,
}: {
  authConfigured: boolean;
  initialLocale: AppLocale;
}) {
  const router = useRouter();
  const [locale, setLocale] = useState<AppLocale>(initialLocale);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const messages = getMessages(locale);
  const t = messages.admin;

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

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
        setError(data.error || t.signInFailed);
        setSubmitting(false);
        return;
      }

      router.refresh();
    } catch {
      setError(t.networkSignInError);
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-page px-5 py-12 text-ink">
      <div className="w-full max-w-md border border-rule bg-panel p-7 sm:p-8">
        <div className="flex items-start justify-between gap-3 border-b border-rule pb-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-amber">
              {t.privateAdmin}
            </p>
            <h1 className="mt-1 text-xl font-semibold text-ink">
              <BrandName name={BRAND_NAME} />
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            <LanguageSwitcher
              locale={locale}
              messages={messages}
              idPrefix="admin-login-lang"
              onChangeLocale={setLocale}
            />
            <div className="flex h-9 w-9 items-center justify-center border border-rule bg-page text-amber">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
        </div>

        {!authConfigured && (
          <div
            role="alert"
            className="mt-5 border border-amber/50 bg-deep-amber/30 p-4 text-xs leading-relaxed text-ink"
          >
            {t.authNotConfigured}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
            >
              {t.ownerEmail}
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
              {t.password}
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
            className="w-full cursor-pointer border border-amber bg-amber px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-page transition-colors hover:bg-amber-hover disabled:opacity-60"
          >
            {submitting ? t.signingIn : t.signIn}
          </button>
        </form>

        <div className="mt-6 border-t border-rule pt-4 text-center">
          <Link
            href={`/${localeToSlug(locale)}`}
            className="text-xs text-muted transition-colors hover:text-amber"
          >
            ← {t.returnToPortfolio}
          </Link>
        </div>
      </div>
    </main>
  );
}
