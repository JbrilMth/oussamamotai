"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { localeToSlug, type AppLocale, type Messages } from "@/lib/i18n";
import { BrandName } from "./BrandName";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function SiteHeader({
  name,
  locale,
  messages,
}: {
  name: string;
  locale: AppLocale;
  messages: Messages;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  const basePath = `/${localeToSlug(locale)}`;
  const navItems = [
    { label: messages.nav.work, href: `${basePath}#work` },
    { label: messages.nav.services, href: `${basePath}#services` },
    { label: messages.nav.about, href: `${basePath}#about` },
    { label: messages.nav.contact, href: `${basePath}#contact` },
  ];

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="relative z-30 border-b border-hairline/80 bg-frame/90 backdrop-blur-xs">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:bg-crimson focus:px-3 focus:py-1.5 focus:text-xs focus:font-semibold focus:uppercase focus:tracking-wider focus:text-ink"
      >
        {messages.nav.skipToContent}
      </a>

      <div className="grid grid-cols-2 items-start gap-4 px-5 py-4 sm:px-7 sm:py-5 md:grid-cols-12 md:items-start lg:px-10">
        {/* Top-left 3-line editorial statement (desktop/tablet) + home link on mobile */}
        <div className="md:col-span-4">
          <div
            className={`hidden font-extrabold uppercase leading-[1.12] text-ink md:block ${
              locale === "zh-CN"
                ? "cjk-glyphs text-xs tracking-[0.08em]"
                : "font-display text-[13px] tracking-[0.06em]"
            }`}
          >
            <span className="block">{messages.nav.statementLine1}</span>
            <span className="block text-crimson">
              {messages.nav.statementLine2}
            </span>
            <span className="block">{messages.nav.statementLine3}</span>
          </div>

          <Link
            href={basePath}
            className="inline-flex items-baseline gap-1.5 text-sm font-semibold uppercase tracking-[0.08em] text-ink transition-colors hover:text-crimson md:hidden"
          >
            <BrandName
              name={name}
              cjkClassName="text-[0.95em] tracking-normal"
            />
          </Link>
        </div>

        {/* Centered small wordmark on desktop */}
        <div className="hidden justify-center pt-0.5 md:col-span-3 md:flex lg:col-span-4">
          <Link
            href={basePath}
            className="inline-flex items-baseline gap-1.5 font-display text-base font-extrabold uppercase tracking-[0.14em] text-ink transition-colors hover:text-crimson"
          >
            <BrandName name={name} cjkClassName="text-[0.88em] font-bold" />
          </Link>
        </div>

        {/* Upper-right compact nav + language switcher + red CTA (desktop) & menu trigger (mobile) */}
        <div className="flex items-start justify-end gap-3 md:col-span-5 lg:col-span-4 lg:gap-4">
          <nav
            aria-label={messages.nav.primaryAriaLabel}
            className="hidden flex-col items-end gap-1 text-[11px] font-medium uppercase tracking-[0.12em] md:flex"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap text-muted transition-colors hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden flex-col items-end gap-2 md:flex">
            <Link
              href={`${basePath}#contact`}
              className="inline-flex shrink-0 whitespace-nowrap bg-crimson px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-crimson-hover"
            >
              {messages.nav.talkAboutProject}
            </Link>
            <LanguageSwitcher
              locale={locale}
              messages={messages}
              idPrefix="lang-switch-desktop"
            />
          </div>

          <button
            id="mobile-menu-toggle"
            ref={toggleBtnRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={
              menuOpen ? messages.nav.closeMenu : messages.nav.openMenu
            }
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center border border-hairline-strong bg-surface text-ink transition-colors hover:border-crimson hover:text-crimson md:hidden"
          >
            {menuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label={messages.nav.mobilePrimaryAriaLabel}
          className="border-t border-hairline bg-surface px-5 py-5 md:hidden"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-muted">
              {messages.nav.statementLine1}{" "}
              <span className="text-crimson">
                {messages.nav.statementLine2}
              </span>{" "}
              {messages.nav.statementLine3}
            </p>
            <LanguageSwitcher
              locale={locale}
              messages={messages}
              idPrefix="lang-switch-mobile"
              onBeforeNavigate={() => setMenuOpen(false)}
            />
          </div>

          <ul className="flex flex-col divide-y divide-hairline">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block py-3 text-sm font-medium uppercase tracking-[0.12em] text-ink transition-colors hover:text-crimson"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 pt-2">
            <Link
              href={`${basePath}#contact`}
              onClick={() => setMenuOpen(false)}
              className="flex w-full items-center justify-center bg-crimson px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-crimson-hover"
            >
              {messages.nav.talkAboutProject}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
