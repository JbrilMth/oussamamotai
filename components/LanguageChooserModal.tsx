"use client";

import { usePathname, useRouter } from "next/navigation";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  BRAND_NAME,
  localeToSlug,
  type AppLocale,
  type Messages,
} from "@/lib/i18n";
import {
  isChooserDismissedForVisit,
  markChooserDismissedForVisit,
  readLocaleCookieClient,
  saveSwitchSnapshot,
  writeLocaleCookieClient,
} from "@/lib/i18n/switch-state";
import { BrandName } from "./BrandName";

export function LanguageChooserModal({
  currentLocale,
  messages,
}: {
  currentLocale: AppLocale;
  messages: Messages;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const enBtnRef = useRef<HTMLButtonElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const saved = readLocaleCookieClient();
    if (!saved && !isChooserDismissedForVisit()) {
      prevFocusRef.current = document.activeElement as HTMLElement | null;
      const frame = window.requestAnimationFrame(() => setOpen(true));
      return () => window.cancelAnimationFrame(frame);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    enBtnRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        markChooserDismissedForVisit();
        setOpen(false);
        prevFocusRef.current?.focus();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            "button, [href], [tabindex]:not([tabindex='-1'])"
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  function handleDismiss() {
    markChooserDismissedForVisit();
    setOpen(false);
    prevFocusRef.current?.focus();
  }

  function handleChoose(targetLocale: AppLocale) {
    writeLocaleCookieClient(targetLocale);
    setOpen(false);

    if (targetLocale === currentLocale) {
      prevFocusRef.current?.focus();
      return;
    }

    saveSwitchSnapshot(null);
    const nextSlug = localeToSlug(targetLocale);
    const stripped = pathname.replace(/^\/(en|zh)(?=\/|$)/, "");
    const nextPath = `/${nextSlug}${stripped || ""}`;
    const search = typeof window !== "undefined" ? window.location.search : "";
    const hash = typeof window !== "undefined" ? window.location.hash : "";

    router.push(`${nextPath}${search}${hash}`, { scroll: false });
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleDismiss();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lang-chooser-title"
        className="w-full max-w-md border border-hairline-strong bg-surface p-6 text-ink shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
          <p className="font-display text-base font-extrabold uppercase tracking-[0.14em] text-ink">
            <BrandName name={BRAND_NAME} cjkClassName="text-[0.88em] font-bold" />
          </p>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label={messages.chooser.closeLabel}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-hairline-strong bg-frame text-muted transition-colors hover:border-crimson hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson motion-reduce:transition-none"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 text-center">
          <h2 id="lang-chooser-title" className="space-y-1">
            <span
              lang="en"
              className="block font-display text-2xl font-extrabold uppercase tracking-wide text-ink sm:text-[1.75rem]"
            >
              {messages.chooser.dialogTitleEn}
            </span>
            <span
              lang="zh-CN"
              className="cjk-glyphs block text-lg text-muted sm:text-xl"
            >
              {messages.chooser.dialogTitleZh}
            </span>
          </h2>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3.5">
          <button
            ref={enBtnRef}
            type="button"
            lang="en"
            onClick={() => handleChoose("en")}
            className="group flex min-h-14 cursor-pointer flex-col items-center justify-center border border-hairline-strong bg-frame px-4 py-4 text-base font-semibold tracking-wide text-ink transition-colors hover:border-crimson hover:bg-crimson focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson motion-reduce:transition-none"
          >
            <span>{messages.chooser.englishLabel}</span>
          </button>

          <button
            type="button"
            lang="zh-CN"
            onClick={() => handleChoose("zh-CN")}
            className="group flex min-h-14 cursor-pointer flex-col items-center justify-center border border-hairline-strong bg-frame px-4 py-4 text-base font-semibold text-ink transition-colors hover:border-crimson hover:bg-crimson focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson motion-reduce:transition-none"
          >
            <span className="cjk-glyphs">{messages.chooser.chineseLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
