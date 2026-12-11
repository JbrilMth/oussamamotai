export type AppLocale = "en" | "zh-CN";
export type LocaleSlug = "en" | "zh";

export const DEFAULT_LOCALE: AppLocale = "en";
export const SUPPORTED_LOCALES: readonly AppLocale[] = ["en", "zh-CN"] as const;
export const SUPPORTED_LOCALE_SLUGS: readonly LocaleSlug[] = [
  "en",
  "zh",
] as const;

export const LOCALE_COOKIE_NAME = "oussama_locale";
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

export const BRAND_NAME = "Oussama 莫泰";

export function slugToLocale(slug: string | undefined | null): AppLocale | null {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  if (normalized === "en") return "en";
  if (normalized === "zh" || normalized === "zh-cn") return "zh-CN";
  return null;
}

export function localeToSlug(locale: AppLocale): LocaleSlug {
  return locale === "zh-CN" ? "zh" : "en";
}

export function parseLocaleCookie(
  value: string | undefined | null
): AppLocale | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  if (normalized === "en") return "en";
  if (normalized === "zh-cn" || normalized === "zh") return "zh-CN";
  return null;
}

export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) return `https://${vercelProd.replace(/\/+$/, "")}`;
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) return `https://${vercelUrl.replace(/\/+$/, "")}`;
  return "http://localhost:3000";
}

export function formatMessage(
  template: string,
  values: Record<string, string | number>
): string {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key: string) => {
    const replacement = values[key];
    return replacement !== undefined ? String(replacement) : match;
  });
}
