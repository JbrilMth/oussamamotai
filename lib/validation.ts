import type { ExternalLinkKind, MediaKind, ProjectStatus } from "./types";

export const VALID_STATUSES: ProjectStatus[] = ["draft", "published", "archived"];
export const VALID_MEDIA_KINDS: MediaKind[] = [
  "website-screenshot",
  "project-artwork",
];
export const VALID_EXTERNAL_LINK_KINDS: ExternalLinkKind[] = [
  "live-site",
  "demo",
];

/**
 * Generates a URL-safe slug from a title, transliterating common Latin diacritics.
 */
export function slugifyTitle(input: string): string {
  const normalized = input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);

  return normalized || "project";
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 80;
}

/**
 * Validates and normalizes an external project URL.
 * Only allows https:// URLs with a valid hostname.
 */
export function validateExternalUrl(raw: string | null | undefined): {
  valid: boolean;
  value: string | null;
  error?: string;
} {
  if (raw == null || raw.trim() === "") {
    return { valid: true, value: null };
  }

  const trimmed = raw.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") {
      return {
        valid: false,
        value: null,
        error: "Project URL must start with https://",
      };
    }
    if (!parsed.hostname || !parsed.hostname.includes(".")) {
      return {
        valid: false,
        value: null,
        error: "Project URL must include a valid domain name.",
      };
    }
    return { valid: true, value: parsed.toString() };
  } catch {
    return {
      valid: false,
      value: null,
      error: "Please enter a valid https:// URL.",
    };
  }
}

/**
 * Returns a safe https:// URL for rendering in an anchor tag, or null if invalid.
 */
export function getSafeExternalHref(url: string | null | undefined): string | null {
  const result = validateExternalUrl(url);
  return result.valid ? result.value : null;
}

/**
 * Validates that a preview image path is a safe local portfolio path, local upload route,
 * or https:// asset URL.
 */
export function isValidImageSrc(src: string | null | undefined): boolean {
  if (!src || typeof src !== "string") return false;
  const trimmed = src.trim();
  if (
    trimmed.startsWith("/portfolio/") ||
    trimmed.startsWith("/api/uploads/")
  ) {
    return !trimmed.includes("..") && !trimmed.includes("\\");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Normalizes a phone number into E.164 digits for WhatsApp wa.me links.
 * e.g. "+86 177 5717 7429" -> "8617757177429"
 */
export function toWhatsAppHref(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const digits = phone.replace(/[^\d]/g, "");
  if (digits.length < 7 || digits.length > 15) return null;
  return `https://wa.me/${digits}`;
}

/**
 * Formats an E.164 phone number for human display if needed.
 * Preserves spacing if already formatted, otherwise formats +86 numbers cleanly.
 */
export function formatDisplayPhone(phone: string | null | undefined): string {
  if (!phone) return "";
  const trimmed = phone.trim();
  if (trimmed.includes(" ")) return trimmed;
  if (/^\+86\d{11}$/.test(trimmed)) {
    return `+86 ${trimmed.slice(3)}`;
  }
  return trimmed;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function sanitizeStringList(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  return input
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter((item) => item.length > 0)
    .slice(0, 20);
}
