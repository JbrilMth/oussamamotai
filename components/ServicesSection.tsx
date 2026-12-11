"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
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

type ServiceId = "websites" | "ecommerce" | "platforms";

interface ServiceDef {
  id: ServiceId;
  projectSlug: string | null;
  imageSrc: string;
}

const SERVICE_DEFS: ServiceDef[] = [
  {
    id: "websites",
    projectSlug: "dian-mo",
    imageSrc: "/portfolio/services/websites.webp",
  },
  {
    id: "ecommerce",
    projectSlug: "chuan-lux",
    imageSrc: "/portfolio/services/ecommerce-stores.webp",
  },
  {
    id: "platforms",
    projectSlug: null,
    imageSrc: "/portfolio/services/custom-platforms.webp",
  },
];

export function ServicesSection({
  projects,
  locale,
  messages,
}: {
  projects: Project[];
  locale: AppLocale;
  messages: Messages;
}) {
  const [activeId, setActiveId] = useState<ServiceId>("websites");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const isZh = locale === "zh-CN";

  useEffect(() => {
    const snap = readSwitchSnapshot();
    if (snap?.activeServiceId) {
      const targetId = snap.activeServiceId;
      const frame = window.requestAnimationFrame(() => setActiveId(targetId));
      return () => window.cancelAnimationFrame(frame);
    }
  }, []);

  const activeDef =
    SERVICE_DEFS.find((s) => s.id === activeId) ?? SERVICE_DEFS[0];
  const activeCopy = messages.services.items[activeDef.id];

  const matchedProject = activeDef.projectSlug
    ? projects.find((p) => p.slug === activeDef.projectSlug)
    : undefined;
  const matchedView = matchedProject
    ? getLocalizedProjectView(matchedProject, locale)
    : null;
  const externalUrl = getSafeExternalHref(matchedProject?.externalUrl);
  const externalLabel =
    matchedProject && matchedView
      ? matchedProject.externalLinkKind === "demo"
        ? formatMessage(messages.services.openProjectDemo, {
            title: matchedView.title,
          })
        : formatMessage(messages.services.visitProject, {
            title: matchedView.title,
          })
      : null;

  function handleTabKeyDown(
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    let nextIndex: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      nextIndex = (index + 1) % SERVICE_DEFS.length;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      nextIndex = (index - 1 + SERVICE_DEFS.length) % SERVICE_DEFS.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = SERVICE_DEFS.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const target = SERVICE_DEFS[nextIndex];
      setActiveId(target.id);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="scroll-mt-6 border-b border-hairline"
    >
      <div className="px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
        {/* Section header */}
        <div className="border-b border-hairline pb-8 md:pb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
            {messages.services.eyebrowPrefix}
            {isZh ? "" : " "}
            <span className="text-crimson">
              {messages.services.eyebrowAccent}
            </span>
          </p>
          <h2
            id="services-heading"
            className={`mt-3 font-extrabold text-ink ${
              isZh
                ? "cjk-glyphs max-w-5xl text-balance text-3xl leading-[1.24] sm:text-4xl lg:text-5xl"
                : "max-w-4xl font-display text-4xl uppercase leading-[0.94] tracking-tight sm:text-5xl lg:text-6xl"
            }`}
          >
            {messages.services.heading}
          </h2>
        </div>

        {/* Shared responsive layout: mobile puts selectors above artwork & details; desktop puts artwork left & selectors right */}
        <div className="mt-8 flex flex-col gap-6 md:mt-10 md:grid md:grid-cols-12 md:items-start md:gap-8 lg:gap-10">
          {/* Service selectors: top on mobile (order-1), right column on desktop (md:order-2) */}
          <div
            role="tablist"
            aria-label={messages.services.tablistAriaLabel}
            className="order-1 flex flex-col justify-between md:order-2 md:col-span-5 md:border-l md:border-hairline md:pl-6 lg:col-span-4 lg:pl-8"
          >
            <div className="grid grid-cols-1 divide-y divide-hairline border-y border-hairline">
              {SERVICE_DEFS.map((service, idx) => {
                const isActive = service.id === activeId;
                const copy = messages.services.items[service.id];
                return (
                  <button
                    key={service.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    id={`service-tab-${service.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`service-panel-${service.id}`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActiveId(service.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`group flex w-full cursor-pointer flex-col gap-2 px-2 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson md:px-0 md:py-6 ${
                      isActive ? "text-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span
                        className={`min-w-0 flex-1 whitespace-normal break-words font-extrabold ${
                          isZh
                            ? "cjk-glyphs text-lg leading-[1.28] sm:text-xl"
                            : "font-display text-xl uppercase leading-[1.05] tracking-wide sm:text-2xl lg:text-[1.7rem]"
                        }`}
                      >
                        {copy.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`h-[2px] w-8 shrink-0 transition-colors ${
                          isActive
                            ? "bg-crimson"
                            : "bg-hairline-strong group-hover:bg-muted"
                        }`}
                      />
                    </div>
                    <span className="hidden text-xs leading-relaxed text-muted md:block">
                      {copy.description}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="hidden pt-6 text-xs text-dim md:block">
              {messages.services.selectorHint}
            </div>
          </div>

          {/* Active artwork & details: below selectors on mobile (order-2), left column on desktop (md:order-1) */}
          <div
            role="tabpanel"
            id={`service-panel-${activeDef.id}`}
            aria-labelledby={`service-tab-${activeDef.id}`}
            className="order-2 space-y-6 md:order-1 md:col-span-7 lg:col-span-8"
          >
            {/* Shared 2.1 / 1 media frame with object-fit: contain so height never shifts */}
            <div className="relative aspect-[21/10] w-full overflow-hidden border border-hairline bg-frame">
              {SERVICE_DEFS.map((service) => {
                const isActive = service.id === activeId;
                const copy = messages.services.items[service.id];
                return (
                  <div
                    key={service.id}
                    aria-hidden={!isActive}
                    className={`absolute inset-0 transition-opacity duration-200 motion-reduce:transition-none ${
                      isActive
                        ? "z-10 opacity-100"
                        : "pointer-events-none z-0 opacity-0"
                    }`}
                  >
                    <Image
                      src={service.imageSrc}
                      alt={copy.alt}
                      fill
                      priority={service.id === "websites"}
                      sizes="(max-width: 767px) 100vw, (max-width: 1023px) 58vw, 840px"
                      className="object-contain object-center"
                    />
                  </div>
                );
              })}
            </div>

            {/* Live accessible service details below the artwork */}
            <div className="grid grid-cols-1 gap-6 border-t border-hairline pt-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h3
                  className={`font-extrabold text-ink ${
                    isZh
                      ? "cjk-glyphs text-xl leading-[1.3] sm:text-2xl"
                      : "font-display text-2xl uppercase leading-none tracking-wide sm:text-[1.65rem]"
                  }`}
                >
                  {activeCopy.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-ink/90 sm:text-base">
                  {activeCopy.description}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold uppercase tracking-[0.12em]">
                  {externalUrl && externalLabel ? (
                    <a
                      href={externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-crimson transition-colors hover:text-crimson-hover"
                    >
                      <span>{externalLabel}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      href="#work"
                      className="inline-flex items-center gap-1.5 text-crimson transition-colors hover:text-crimson-hover"
                    >
                      <span>{messages.services.exploreSelectedWork}</span>
                      <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}

                  <Link
                    href="#contact"
                    className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-ink"
                  >
                    <span>{messages.services.discussScope}</span>
                  </Link>
                </div>
              </div>

              <ul className="space-y-2 border-l border-hairline pl-5 text-xs text-muted lg:col-span-5">
                {activeCopy.scope.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-crimson"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
