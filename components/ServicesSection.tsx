"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useRef, useState } from "react";
import type { Project } from "@/lib/types";
import { getSafeExternalHref } from "@/lib/validation";

interface ServiceItem {
  id: "websites" | "ecommerce" | "platforms";
  title: string;
  description: string;
  scope: string[];
  projectSlug: string | null;
  imageSrc: string;
  imageAlt: string;
}

const SERVICE_ITEMS: ServiceItem[] = [
  {
    id: "websites",
    title: "Websites",
    description:
      "Business sites, portfolios, landing pages, and product showcases built with clear hierarchy, fast loading, and straightforward content updates.",
    scope: [
      "Company & brand websites",
      "Product launch showcases",
      "Responsive editorial layouts",
    ],
    projectSlug: "dian-mo",
    imageSrc: "/portfolio/services/websites.webp",
    imageAlt: "Desktop and phone views of the same editorial website layout",
  },
  {
    id: "ecommerce",
    title: "E-commerce Stores",
    description:
      "Storefronts, product catalogs, product pages, and shopping flows engineered around how customers browse, compare, and buy.",
    scope: [
      "Collection & category browsing",
      "Product detail & variant views",
      "Cart & checkout workflows",
    ],
    projectSlug: "chuan-lux",
    imageSrc: "/portfolio/services/ecommerce-stores.webp",
    imageAlt: "Headphones and product displays beside a shopping cart interface",
  },
  {
    id: "platforms",
    title: "Custom Platforms & Web Apps",
    description:
      "Service platforms, dashboards, and internal tools with accounts, databases, and API integrations tailored to your operations.",
    scope: [
      "Role-based accounts & admin panels",
      "PostgreSQL & MySQL data modeling",
      "Third-party & internal APIs",
    ],
    projectSlug: null,
    imageSrc: "/portfolio/services/custom-platforms.webp",
    imageAlt: "A dashboard and connected modules representing workflows and data",
  },
];

export function ServicesSection({ projects }: { projects: Project[] }) {
  const [activeId, setActiveId] = useState<ServiceItem["id"]>("websites");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeService =
    SERVICE_ITEMS.find((s) => s.id === activeId) ?? SERVICE_ITEMS[0];

  const matchedProject = activeService.projectSlug
    ? projects.find((p) => p.slug === activeService.projectSlug)
    : undefined;
  const externalUrl = getSafeExternalHref(matchedProject?.externalUrl);
  const externalLabel =
    matchedProject?.externalLinkKind === "demo"
      ? `Open ${matchedProject.title} demo`
      : matchedProject
        ? `Visit ${matchedProject.title}`
        : null;

  function handleTabKeyDown(
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    let nextIndex: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      nextIndex = (index + 1) % SERVICE_ITEMS.length;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      nextIndex = (index - 1 + SERVICE_ITEMS.length) % SERVICE_ITEMS.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = SERVICE_ITEMS.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const target = SERVICE_ITEMS[nextIndex];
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
            Core <span className="text-crimson">Services</span>
          </p>
          <h2
            id="services-heading"
            className="mt-3 max-w-4xl font-display text-4xl font-extrabold uppercase leading-[0.94] tracking-tight text-ink sm:text-5xl lg:text-6xl"
          >
            From the first screen to the system behind it.
          </h2>
        </div>

        {/* Shared responsive layout: mobile puts selectors above artwork & details; desktop puts artwork left & selectors right */}
        <div className="mt-8 flex flex-col gap-6 md:mt-10 md:grid md:grid-cols-12 md:items-start md:gap-8 lg:gap-10">
          {/* Service selectors: top on mobile (order-1), right column on desktop (md:order-2) */}
          <div
            role="tablist"
            aria-label="Service areas"
            className="order-1 flex flex-col justify-between md:order-2 md:col-span-5 md:border-l md:border-hairline md:pl-6 lg:col-span-4 lg:pl-8"
          >
            <div className="grid grid-cols-1 divide-y divide-hairline border-y border-hairline">
              {SERVICE_ITEMS.map((service, idx) => {
                const isActive = service.id === activeId;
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
                    className={`group flex w-full flex-col gap-2 px-2 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson md:px-0 md:py-6 ${
                      isActive ? "text-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="min-w-0 flex-1 whitespace-normal break-words font-display text-xl font-extrabold uppercase leading-[1.05] tracking-wide sm:text-2xl lg:text-[1.7rem]">
                        {service.title}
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
                      {service.description}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="hidden pt-6 text-xs text-dim md:block">
              Select a service to preview matching artwork and technical scope.
            </div>
          </div>

          {/* Active artwork & details: below selectors on mobile (order-2), left column on desktop (md:order-1) */}
          <div
            role="tabpanel"
            id={`service-panel-${activeService.id}`}
            aria-labelledby={`service-tab-${activeService.id}`}
            className="order-2 space-y-6 md:order-1 md:col-span-7 lg:col-span-8"
          >
            {/* Shared 2.1 / 1 media frame with object-fit: contain so height never shifts */}
            <div className="relative aspect-[21/10] w-full overflow-hidden border border-hairline bg-frame">
              {SERVICE_ITEMS.map((service) => {
                const isActive = service.id === activeId;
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
                      alt={service.imageAlt}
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
                <h3 className="font-display text-2xl font-extrabold uppercase leading-none tracking-wide text-ink sm:text-[1.65rem]">
                  {activeService.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-ink/90 sm:text-base">
                  {activeService.description}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold uppercase tracking-[0.14em]">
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
                      <span>Explore selected work</span>
                      <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}

                  <Link
                    href="#contact"
                    className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-ink"
                  >
                    <span>Discuss this scope</span>
                  </Link>
                </div>
              </div>

              <ul className="space-y-2 border-l border-hairline pl-5 text-xs text-muted lg:col-span-5">
                {activeService.scope.map((item) => (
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
