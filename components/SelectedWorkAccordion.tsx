"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  formatMessage,
  getLocalizedProjectView,
  type AppLocale,
  type Messages,
} from "@/lib/i18n";
import { readSwitchSnapshot } from "@/lib/i18n/switch-state";
import type { Project } from "@/lib/types";
import { getSafeExternalHref } from "@/lib/validation";

export function SelectedWorkAccordion({
  projects,
  locale,
  messages,
}: {
  projects: Project[];
  locale: AppLocale;
  messages: Messages;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const triggerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const pendingAnchorIdRef = useRef<string | null>(null);

  useEffect(() => {
    const snap = readSwitchSnapshot();
    if (snap?.openWorkId && projects.some((p) => p.id === snap.openWorkId)) {
      const targetId = snap.openWorkId;
      const frame = window.requestAnimationFrame(() => setOpenId(targetId));
      return () => window.cancelAnimationFrame(frame);
    }
  }, [projects]);

  useEffect(() => {
    const anchorId = pendingAnchorIdRef.current;
    if (!anchorId || openId !== anchorId) return;
    pendingAnchorIdRef.current = null;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const delay = prefersReduced ? 0 : 330;
    const timer = window.setTimeout(() => {
      const btn = triggerRefs.current.get(anchorId);
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      if (rect.top < 16 || rect.top > window.innerHeight - 80) {
        btn.scrollIntoView({
          block: "start",
          behavior: prefersReduced ? "auto" : "smooth",
        });
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [openId]);

  function handleToggle(projectId: string) {
    if (openId === projectId) {
      setOpenId(null);
      return;
    }

    if (openId) {
      const prevIdx = projects.findIndex((p) => p.id === openId);
      const nextIdx = projects.findIndex((p) => p.id === projectId);
      if (prevIdx !== -1 && nextIdx !== -1 && prevIdx < nextIdx) {
        pendingAnchorIdRef.current = projectId;
      }
    }

    setOpenId(projectId);
  }

  if (projects.length === 0) {
    return (
      <p className="border-y border-hairline py-14 text-sm text-muted">
        {messages.work.empty}
      </p>
    );
  }

  return (
    <div className="divide-y divide-hairline border-y border-hairline">
      {projects.map((project) => {
        const isOpen = openId === project.id;
        const triggerId = `work-trigger-${project.id}`;
        const panelId = `work-panel-${project.id}`;
        const view = getLocalizedProjectView(project, locale);
        const safeUrl = getSafeExternalHref(project.externalUrl);
        const isDemo = project.externalLinkKind === "demo";
        const linkLabel = isDemo
          ? messages.work.viewDemo
          : messages.work.viewLiveSite;
        const linkAria = formatMessage(
          isDemo ? messages.work.viewDemoAria : messages.work.viewLiveSiteAria,
          { title: view.title }
        );
        const hasCjkTitle = /[\u4e00-\u9fff]/.test(view.title);

        return (
          <article key={project.id} data-work-id={project.id} className="relative">
            <h3 className="m-0">
              <button
                ref={(el) => {
                  if (el) triggerRefs.current.set(project.id, el);
                  else triggerRefs.current.delete(project.id);
                }}
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                data-open={isOpen ? "true" : "false"}
                onClick={() => handleToggle(project.id)}
                className="work-row-trigger relative flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson sm:py-8 lg:py-10"
              >
                {/* Thin red accent rule sliding in from the left */}
                <span
                  aria-hidden="true"
                  className="work-row-rule pointer-events-none absolute left-0 top-0 h-[2px] w-full bg-crimson"
                />

                <span
                  className={`work-row-title min-w-0 flex-1 break-words font-extrabold uppercase text-ink ${
                    hasCjkTitle
                      ? "cjk-glyphs text-[clamp(2rem,5.4vw,4.75rem)] leading-[1.12]"
                      : "font-display text-[clamp(2.35rem,6.5vw,6.25rem)] leading-[0.94] tracking-[-0.01em]"
                  }`}
                >
                  {view.title}
                </span>

                {/* Small + / - decorative indicator on the far right */}
                <span
                  aria-hidden="true"
                  className="work-row-indicator relative flex h-7 w-7 shrink-0 items-center justify-center text-muted sm:h-8 sm:w-8"
                >
                  <span className="block h-[2px] w-5 bg-current sm:w-6" />
                  <span
                    className={`absolute block h-5 w-[2px] bg-current transition-all duration-300 ease-out motion-reduce:transition-none sm:h-6 ${
                      isOpen
                        ? "rotate-90 scale-y-0 opacity-0"
                        : "rotate-0 scale-y-100 opacity-100"
                    }`}
                  />
                </span>
              </button>
            </h3>

            {/* Intrinsic-height 320ms expanding panel; inert removes closed controls from keyboard tab order */}
            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              data-open={isOpen ? "true" : "false"}
              className="work-accordion-panel"
            >
              <div className="min-h-0 overflow-hidden" inert={!isOpen}>
                <div
                  className={`pb-8 pt-2 transition-opacity duration-300 ease-out motion-reduce:transition-none sm:pb-10 lg:pb-12 ${
                    isOpen ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {project.previewImage ? (
                    <div className="w-full border border-hairline bg-surface">
                      <Image
                        src={project.previewImage}
                        alt={view.alt}
                        width={project.previewWidth ?? 1888}
                        height={project.previewHeight ?? 890}
                        sizes="(max-width: 1360px) 94vw, 1280px"
                        className="mx-auto block h-auto max-h-[82vh] w-full object-contain"
                        unoptimized={project.previewImage.startsWith(
                          "/api/uploads/"
                        )}
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-[21/10] w-full items-center justify-center border border-hairline bg-surface text-xs uppercase tracking-[0.14em] text-dim">
                      {messages.work.previewUnavailable}
                    </div>
                  )}

                  {safeUrl && (
                    <div className="mt-5 flex items-center justify-start sm:mt-6">
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={linkAria}
                        className="group/cta inline-flex items-center gap-2 border border-hairline-strong bg-surface px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:border-crimson hover:bg-crimson focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
                      >
                        <span>{linkLabel}</span>
                        <ArrowUpRight
                          className="h-4 w-4 text-crimson transition-transform duration-200 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5 group-hover/cta:text-ink motion-reduce:transition-none"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
