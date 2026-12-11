"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  localeToSlug,
  type AppLocale,
  type Messages,
} from "@/lib/i18n";
import {
  saveSwitchSnapshot,
  writeLocaleCookieClient,
} from "@/lib/i18n/switch-state";

interface LanguageSwitcherProps {
  locale: AppLocale;
  messages: Messages;
  idPrefix: string;
  /** Optional controlled handler (used in /admin to preserve unsaved form state). */
  onChangeLocale?: (nextLocale: AppLocale) => void;
  /** Optional callback before navigating (e.g. closing mobile menu). */
  onBeforeNavigate?: () => void;
  className?: string;
}

export function LanguageSwitcher({
  locale,
  messages,
  idPrefix,
  onChangeLocale,
  onBeforeNavigate,
  className = "",
}: LanguageSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();

  function handleSelect(targetLocale: AppLocale) {
    if (targetLocale === locale) return;

    writeLocaleCookieClient(targetLocale);

    if (onChangeLocale) {
      onChangeLocale(targetLocale);
      return;
    }

    const focusId = `${idPrefix}-${localeToSlug(targetLocale)}`;
    saveSwitchSnapshot(focusId);
    onBeforeNavigate?.();

    const nextSlug = localeToSlug(targetLocale);
    const stripped = pathname.replace(/^\/(en|zh)(?=\/|$)/, "");
    const nextPath = `/${nextSlug}${stripped || ""}`;
    const search = typeof window !== "undefined" ? window.location.search : "";
    const hash = typeof window !== "undefined" ? window.location.hash : "";

    router.push(`${nextPath}${search}${hash}`, { scroll: false });
  }

  return (
    <div
      role="group"
      aria-label={messages.nav.changeLanguage}
      className={`inline-flex items-center border border-hairline-strong bg-surface text-[11px] font-semibold tracking-[0.08em] ${className}`.trim()}
    >
      <button
        id={`${idPrefix}-en`}
        type="button"
        lang="en"
        aria-pressed={locale === "en"}
        aria-current={locale === "en" ? "true" : undefined}
        onClick={() => handleSelect("en")}
        className={`cursor-pointer px-2.5 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson motion-reduce:transition-none ${
          locale === "en"
            ? "bg-crimson text-ink"
            : "text-muted hover:text-ink"
        }`}
      >
        EN
      </button>
      <span
        aria-hidden="true"
        className="h-4 w-px bg-hairline-strong"
      />
      <button
        id={`${idPrefix}-zh`}
        type="button"
        lang="zh-CN"
        aria-pressed={locale === "zh-CN"}
        aria-current={locale === "zh-CN" ? "true" : undefined}
        onClick={() => handleSelect("zh-CN")}
        className={`cursor-pointer px-2.5 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson motion-reduce:transition-none ${
          locale === "zh-CN"
            ? "bg-crimson text-ink"
            : "text-muted hover:text-ink"
        }`}
      >
        中文
      </button>
      <span className="sr-only" aria-live="polite">
        {messages.nav.activeLanguageAnnouncement}
      </span>
    </div>
  );
}
