import { cacheLife } from "next/cache";
import Link from "next/link";
import { localeToSlug, type AppLocale, type Messages } from "@/lib/i18n";
import { BrandName } from "./BrandName";

export async function SiteFooter({
  name,
  locale,
  messages,
}: {
  name: string;
  locale: AppLocale;
  messages: Messages;
}) {
  "use cache";
  cacheLife("days");
  const year = new Date().getFullYear();
  const basePath = `/${localeToSlug(locale)}`;

  return (
    <footer className="border-t border-hairline bg-frame">
      <div className="flex flex-col gap-3 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
        <div className="flex items-baseline gap-3">
          <Link
            href={basePath}
            className="font-display text-sm font-extrabold uppercase tracking-[0.12em] text-ink transition-colors hover:text-crimson"
          >
            <BrandName name={name} cjkClassName="text-[0.9em]" />
          </Link>
          <span className="text-xs text-dim">© {year}</span>
        </div>

        <nav
          aria-label={messages.nav.footerAriaLabel}
          className="flex flex-wrap items-center gap-6 text-[11px] font-medium uppercase tracking-[0.14em]"
        >
          <Link
            href={`${basePath}#work`}
            className="text-muted transition-colors hover:text-ink"
          >
            {messages.nav.work}
          </Link>
          <Link
            href={`${basePath}#services`}
            className="text-muted transition-colors hover:text-ink"
          >
            {messages.nav.services}
          </Link>
          <Link
            href={`${basePath}#about`}
            className="text-muted transition-colors hover:text-ink"
          >
            {messages.nav.about}
          </Link>
          <Link
            href={`${basePath}#contact`}
            className="text-muted transition-colors hover:text-ink"
          >
            {messages.nav.contact}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
