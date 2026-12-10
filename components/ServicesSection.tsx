"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { useState } from "react";
import type { Project } from "@/lib/types";
import { getSafeExternalHref } from "@/lib/validation";

interface ServiceItem {
  id: "websites" | "ecommerce" | "platforms";
  index: string;
  title: string;
  description: string;
  scope: string[];
  projectSlug: string | null;
  fallbackImage: string | null;
  fallbackWidth: number;
  fallbackHeight: number;
  fallbackAlt: string;
  fallbackProjectTitle: string;
  fallbackIsScreenshot: boolean;
}

const SERVICE_ITEMS: ServiceItem[] = [
  {
    id: "websites",
    index: "01",
    title: "Websites",
    description:
      "Business sites, portfolios, landing pages, and product showcases built with clear hierarchy, fast loading, and straightforward content updates.",
    scope: [
      "Company & brand websites",
      "Product launch showcases",
      "Responsive editorial layouts",
    ],
    projectSlug: "dian-mo",
    fallbackImage: "/portfolio/projects/dian-mo.webp",
    fallbackWidth: 1886,
    fallbackHeight: 892,
    fallbackAlt:
      "Helmeted rider on a matte-black Dian Mo electric dirt bike in a pale studio",
    fallbackProjectTitle: "Dian Mo",
    fallbackIsScreenshot: true,
  },
  {
    id: "ecommerce",
    index: "02",
    title: "E-commerce Stores",
    description:
      "Storefronts, product catalogs, product pages, and shopping flows engineered around how customers browse, compare, and buy.",
    scope: [
      "Collection & category browsing",
      "Product detail & variant views",
      "Cart & checkout workflows",
    ],
    projectSlug: "chuan-lux",
    fallbackImage: "/portfolio/projects/chuan-lux.webp",
    fallbackWidth: 1896,
    fallbackHeight: 892,
    fallbackAlt:
      "Chuān LUX website with two Between Banks campaign portraits and collection navigation",
    fallbackProjectTitle: "Chuān LUX",
    fallbackIsScreenshot: true,
  },
  {
    id: "platforms",
    index: "03",
    title: "Custom Platforms & Web Apps",
    description:
      "Service platforms, dashboards, and internal tools with accounts, databases, and API integrations tailored to your operations.",
    scope: [
      "Role-based accounts & admin panels",
      "PostgreSQL & MySQL data modeling",
      "Third-party & internal APIs",
    ],
    projectSlug: null,
    fallbackImage: null,
    fallbackWidth: 1600,
    fallbackHeight: 1000,
    fallbackAlt: "Custom platform architecture overview",
    fallbackProjectTitle: "Selected Work",
    fallbackIsScreenshot: false,
  },
];

function PlatformTypographyPanel() {
  return (
    <div className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden border border-hairline bg-surface p-6 sm:p-8 lg:p-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(60% 60% at 88% 85%, rgba(216, 22, 54, 0.22), rgba(7, 7, 7, 0) 70%)",
        }}
      />
      <div className="relative z-10 flex items-center justify-between border-b border-hairline pb-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-crimson">
          System Architecture
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
          Full-Stack Delivery
        </span>
      </div>

      <div className="relative z-10 my-auto py-6">
        <p className="font-display text-3xl font-extrabold uppercase leading-[0.96] tracking-tight text-ink sm:text-4xl lg:text-5xl">
          ACCOUNTS.
          <br />
          <span className="text-crimson">DATABASES.</span>
          <br />
          API WORKFLOWS.
        </p>
      </div>

      <div className="relative z-10 grid grid-cols-3 gap-3 border-t border-hairline pt-4 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
        <div>
          <span className="block text-crimson">01</span>
          Auth &amp; Roles
        </div>
        <div>
          <span className="block text-crimson">02</span>
          SQL Schema
        </div>
        <div>
          <span className="block text-crimson">03</span>
          REST / Admin
        </div>
      </div>
    </div>
  );
}

function ServiceMediaPreview({
  imageSrc,
  imageAlt,
  width,
  height,
  isScreenshot,
  sizes,
}: {
  imageSrc: string | null;
  imageAlt: string;
  width: number;
  height: number;
  isScreenshot: boolean;
  sizes: string;
}) {
  if (!imageSrc) {
    return <PlatformTypographyPanel />;
  }

  if (isScreenshot) {
    return (
      <div className="w-full border border-hairline bg-surface">
        <Image
          src={imageSrc}
          alt={imageAlt}
          width={width}
          height={height}
          sizes={sizes}
          className="block h-auto w-full"
          unoptimized={imageSrc.startsWith("/api/uploads/")}
        />
      </div>
    );
  }

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden border border-hairline bg-surface">
      <div className="relative h-full w-full overflow-hidden bg-frame">
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          sizes={sizes}
          className="object-cover object-center"
          unoptimized={imageSrc.startsWith("/api/uploads/")}
        />
      </div>
    </div>
  );
}

export function ServicesSection({ projects }: { projects: Project[] }) {
  const [activeId, setActiveId] = useState<ServiceItem["id"]>("websites");
  const [mobileOpenId, setMobileOpenId] = useState<ServiceItem["id"] | null>(
    "websites"
  );

  function resolveServiceMedia(service: ServiceItem) {
    const matchedProject = service.projectSlug
      ? projects.find((p) => p.slug === service.projectSlug)
      : undefined;
    const imageSrc = matchedProject?.previewImage || service.fallbackImage;
    const imageAlt = matchedProject?.alt || service.fallbackAlt;
    const width = matchedProject?.previewWidth ?? service.fallbackWidth;
    const height = matchedProject?.previewHeight ?? service.fallbackHeight;
    const externalUrl = getSafeExternalHref(matchedProject?.externalUrl);
    const externalLabel =
      matchedProject?.externalLinkKind === "demo"
        ? `Open ${matchedProject.title} demo`
        : matchedProject
          ? `Visit ${matchedProject.title}`
          : null;
    const isScreenshot = matchedProject
      ? matchedProject.mediaKind === "website-screenshot"
      : service.fallbackIsScreenshot;

    return {
      matchedProject,
      imageSrc,
      imageAlt,
      width,
      height,
      externalUrl,
      externalLabel,
      isScreenshot,
    };
  }

  const activeService =
    SERVICE_ITEMS.find((s) => s.id === activeId) ?? SERVICE_ITEMS[0];
  const activeMedia = resolveServiceMedia(activeService);

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="scroll-mt-6 border-b border-hairline"
    >
      <div className="px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
        {/* Section header */}
        <div className="grid grid-cols-1 gap-6 border-b border-hairline pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-9">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Core <span className="text-crimson">Services</span>
            </p>
            <h2
              id="services-heading"
              className="mt-3 font-display text-4xl font-extrabold uppercase leading-[0.94] tracking-tight text-ink sm:text-5xl lg:text-6xl"
            >
              From the first screen to the system behind it.
            </h2>
          </div>

          <div className="hidden lg:col-span-3 lg:flex lg:justify-end">
            <span
              aria-hidden="true"
              className="font-display text-8xl font-extrabold leading-none tracking-tighter text-hairline-strong select-none"
            >
              {activeService.index}
            </span>
          </div>
        </div>

        {/* Desktop interactive selector + featured panel */}
        <div className="mt-10 hidden grid-cols-12 gap-8 md:grid lg:gap-10">
          {/* Left: featured visual + active description */}
          <div className="col-span-7 flex flex-col justify-between gap-6 lg:col-span-8">
            <div
              role="tabpanel"
              id={`service-panel-${activeService.id}`}
              aria-labelledby={`service-tab-${activeService.id}`}
              className="space-y-6"
            >
              <ServiceMediaPreview
                imageSrc={activeMedia.imageSrc}
                imageAlt={activeMedia.imageAlt}
                width={activeMedia.width}
                height={activeMedia.height}
                isScreenshot={activeMedia.isScreenshot}
                sizes="(max-width: 1024px) 58vw, 780px"
              />

              <div className="grid grid-cols-1 gap-6 border-t border-hairline pt-6 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <p className="text-base leading-relaxed text-ink/95">
                    {activeService.description}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-5 text-xs font-semibold uppercase tracking-[0.14em]">
                    {activeMedia.externalUrl && activeMedia.externalLabel ? (
                      <a
                        href={activeMedia.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-crimson transition-colors hover:text-crimson-hover"
                      >
                        <span>{activeMedia.externalLabel}</span>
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

          {/* Right: compact service selectors */}
          <div
            role="tablist"
            aria-label="Service areas"
            aria-orientation="vertical"
            className="col-span-5 flex flex-col justify-between border-l border-hairline pl-6 lg:col-span-4 lg:pl-8"
          >
            <div className="divide-y divide-hairline border-y border-hairline">
              {SERVICE_ITEMS.map((service) => {
                const isActive = service.id === activeId;
                return (
                  <button
                    key={service.id}
                    id={`service-tab-${service.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`service-panel-${service.id}`}
                    onClick={() => setActiveId(service.id)}
                    className={`group flex w-full flex-col gap-2 py-6 text-left transition-colors ${
                      isActive ? "text-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`font-mono text-xs tracking-[0.14em] ${
                          isActive ? "text-crimson" : "text-dim"
                        }`}
                      >
                        {service.index}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`h-[2px] w-8 transition-colors ${
                          isActive
                            ? "bg-crimson"
                            : "bg-hairline-strong group-hover:bg-muted"
                        }`}
                      />
                    </div>
                    <span className="font-display text-2xl font-extrabold uppercase leading-none tracking-wide lg:text-[1.7rem]">
                      {service.title}
                    </span>
                    <span className="text-xs leading-relaxed text-muted">
                      {service.description}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-6 text-xs text-dim">
              Select a service to preview matching work and technical scope.
            </div>
          </div>
        </div>

        {/* Mobile accessible accordion */}
        <div className="mt-8 divide-y divide-hairline border-y border-hairline md:hidden">
          {SERVICE_ITEMS.map((service) => {
            const isOpen = mobileOpenId === service.id;
            const media = resolveServiceMedia(service);
            return (
              <div key={service.id} className="py-4">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`mobile-service-${service.id}`}
                  onClick={() => setMobileOpenId(isOpen ? null : service.id)}
                  className="flex w-full items-center justify-between gap-4 py-2 text-left"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-crimson">
                      {service.index}
                    </span>
                    <span className="font-display text-2xl font-extrabold uppercase tracking-wide text-ink">
                      {service.title}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-muted transition-transform ${
                      isOpen ? "rotate-180 text-crimson" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div
                    id={`mobile-service-${service.id}`}
                    className="mt-4 space-y-4 pb-2"
                  >
                    <ServiceMediaPreview
                      imageSrc={media.imageSrc}
                      imageAlt={media.imageAlt}
                      width={media.width}
                      height={media.height}
                      isScreenshot={media.isScreenshot}
                      sizes="100vw"
                    />

                    <p className="text-sm leading-relaxed text-muted">
                      {service.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-semibold uppercase tracking-[0.12em]">
                      {media.externalUrl && media.externalLabel ? (
                        <a
                          href={media.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-crimson"
                        >
                          <span>{media.externalLabel}</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </a>
                      ) : (
                        <Link
                          href="#work"
                          className="inline-flex items-center gap-1.5 text-crimson"
                        >
                          <span>Explore selected work</span>
                          <ArrowDownRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </Link>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
