"use client";

import { useEffect } from "react";
import {
  clearSwitchSnapshot,
  readSwitchSnapshot,
} from "@/lib/i18n/switch-state";

/**
 * Restores scroll position (anchored to the nearest visible section/row)
 * and switcher focus immediately after switching between /en and /zh.
 */
export function SwitchStateRestorer() {
  useEffect(() => {
    const snapshot = readSwitchSnapshot();
    if (!snapshot) return;

    const frame = window.requestAnimationFrame(() => {
      if (snapshot.anchorId) {
        const anchorEl = document.getElementById(snapshot.anchorId);
        if (anchorEl) {
          const rect = anchorEl.getBoundingClientRect();
          const delta = rect.top - snapshot.anchorTop;
          if (Math.abs(delta) > 1) {
            window.scrollBy({ top: delta, behavior: "instant" });
          }
        } else if (snapshot.scrollY > 0) {
          window.scrollTo({ top: snapshot.scrollY, behavior: "instant" });
        }
      } else if (snapshot.scrollY > 0) {
        window.scrollTo({ top: snapshot.scrollY, behavior: "instant" });
      }

      if (snapshot.focusTargetId) {
        const target = document.getElementById(snapshot.focusTargetId);
        if (target && target.offsetParent !== null) {
          target.focus({ preventScroll: true });
        } else {
          const fallback =
            document.getElementById("mobile-menu-toggle") ??
            document.getElementById("main-content");
          fallback?.focus({ preventScroll: true });
        }
      }

      // Leave snapshot available briefly for ServicesSection / SelectedWorkAccordion initial mount, then clear
      window.setTimeout(() => clearSwitchSnapshot(), 400);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  return null;
}
