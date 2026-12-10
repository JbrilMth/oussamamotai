"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BrandName } from "./BrandName";

const NAV_ITEMS = [
  { label: "Work", href: "/#work" },
  { label: "Services", href: "/#services" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export function SiteHeader({ name }: { name: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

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
        Skip to content
      </a>

      <div className="grid grid-cols-2 items-start gap-4 px-5 py-4 sm:px-7 sm:py-5 md:grid-cols-12 md:items-start lg:px-10">
        {/* Top-left 3-line editorial statement (desktop/tablet) + home link on mobile */}
        <div className="md:col-span-4">
          <div className="hidden font-display text-[13px] font-extrabold uppercase leading-[1.08] tracking-[0.06em] text-ink md:block">
            <span className="block">Websites.</span>
            <span className="block text-crimson">Stores.</span>
            <span className="block">Custom platforms.</span>
          </div>

          <Link
            href="/"
            className="inline-flex items-baseline gap-1.5 text-sm font-semibold tracking-[0.08em] uppercase text-ink transition-colors hover:text-crimson md:hidden"
          >
            <BrandName name={name} cjkClassName="text-[0.95em] tracking-normal" />
          </Link>
        </div>

        {/* Centered small wordmark on desktop */}
        <div className="hidden justify-center pt-0.5 md:col-span-4 md:flex">
          <Link
            href="/"
            className="inline-flex items-baseline gap-1.5 font-display text-base font-extrabold uppercase tracking-[0.14em] text-ink transition-colors hover:text-crimson"
          >
            <BrandName name={name} cjkClassName="text-[0.88em] font-bold" />
          </Link>
        </div>

        {/* Upper-right compact nav + red CTA (desktop) & menu trigger (mobile) */}
        <div className="flex items-start justify-end gap-4 md:col-span-4 lg:gap-6">
          <nav
            aria-label="Primary"
            className="hidden flex-col items-end gap-1 text-[11px] font-medium uppercase tracking-[0.14em] md:flex"
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-muted transition-colors hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/#contact"
            className="hidden shrink-0 bg-crimson px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-crimson-hover md:inline-flex"
          >
            Talk About a Project
          </Link>

          <button
            ref={toggleBtnRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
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
          aria-label="Mobile primary"
          className="border-t border-hairline bg-surface px-5 py-5 md:hidden"
        >
          <p className="mb-4 font-display text-xs font-extrabold uppercase tracking-[0.12em] text-muted">
            Websites. <span className="text-crimson">Stores.</span> Custom
            platforms.
          </p>
          <ul className="flex flex-col divide-y divide-hairline">
            {NAV_ITEMS.map((item) => (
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
              href="/#contact"
              onClick={() => setMenuOpen(false)}
              className="flex w-full items-center justify-center bg-crimson px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-crimson-hover"
            >
              Talk About a Project
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
