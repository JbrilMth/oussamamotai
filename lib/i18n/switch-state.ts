"use client";

import {
  LOCALE_COOKIE_MAX_AGE,
  LOCALE_COOKIE_NAME,
  parseLocaleCookie,
  type AppLocale,
} from "./config";

const SWITCH_STATE_KEY = "oussama_locale_switch_state";
const CHOOSER_DISMISSED_KEY = "oussama_locale_chooser_dismissed";

export interface SwitchSnapshot {
  anchorId: string | null;
  anchorTop: number;
  scrollY: number;
  activeServiceId: "websites" | "ecommerce" | "platforms" | null;
  openWorkId: string | null;
  focusTargetId: string | null;
  timestamp: number;
}

export function writeLocaleCookieClient(locale: AppLocale): void {
  const secure =
    typeof window !== "undefined" && window.location.protocol === "https:"
      ? "; Secure"
      : "";
  document.cookie = `${LOCALE_COOKIE_NAME}=${encodeURIComponent(locale)}; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
}

export function readLocaleCookieClient(): AppLocale | null {
  if (typeof document === "undefined") return null;
  const parts = document.cookie.split(";");
  for (const part of parts) {
    const [rawKey, ...rest] = part.trim().split("=");
    if (rawKey === LOCALE_COOKIE_NAME) {
      return parseLocaleCookie(decodeURIComponent(rest.join("=")));
    }
  }
  return null;
}

export function isChooserDismissedForVisit(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(CHOOSER_DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

export function markChooserDismissedForVisit(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(CHOOSER_DISMISSED_KEY, "1");
  } catch {
    // ignore storage restrictions
  }
}

function findNearestVisibleAnchor(): { anchorId: string | null; anchorTop: number } {
  const candidates = Array.from(
    document.querySelectorAll<HTMLElement>(
      "section[id], article[data-work-id], button[id^='work-trigger-']"
    )
  );

  let best: { id: string; top: number; dist: number } | null = null;
  for (const el of candidates) {
    const id = el.id;
    if (!id) continue;
    const rect = el.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) continue;
    const dist = Math.abs(rect.top - 96);
    if (!best || dist < best.dist) {
      best = { id, top: rect.top, dist };
    }
  }

  return best
    ? { anchorId: best.id, anchorTop: Math.round(best.top) }
    : { anchorId: null, anchorTop: 0 };
}

export function saveSwitchSnapshot(focusTargetId: string | null): void {
  if (typeof window === "undefined") return;
  try {
    const activeServiceBtn = document.querySelector<HTMLElement>(
      "#services [role='tab'][aria-selected='true']"
    );
    const rawServiceId = activeServiceBtn?.id.replace("service-tab-", "") ?? null;
    const activeServiceId =
      rawServiceId === "websites" ||
      rawServiceId === "ecommerce" ||
      rawServiceId === "platforms"
        ? rawServiceId
        : null;

    const openWorkBtn = document.querySelector<HTMLElement>(
      "#work h3 > button[aria-expanded='true']"
    );
    const openWorkId = openWorkBtn?.id.replace("work-trigger-", "") ?? null;

    const { anchorId, anchorTop } = findNearestVisibleAnchor();

    const snapshot: SwitchSnapshot = {
      anchorId,
      anchorTop,
      scrollY: window.scrollY,
      activeServiceId,
      openWorkId,
      focusTargetId,
      timestamp: Date.now(),
    };

    window.sessionStorage.setItem(SWITCH_STATE_KEY, JSON.stringify(snapshot));
  } catch {
    // ignore storage errors
  }
}

export function readSwitchSnapshot(): SwitchSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SWITCH_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SwitchSnapshot;
    if (Date.now() - parsed.timestamp > 15_000) {
      window.sessionStorage.removeItem(SWITCH_STATE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearSwitchSnapshot(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(SWITCH_STATE_KEY);
  } catch {
    // ignore
  }
}
