import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight } from "lucide-react";
import { BrandName } from "@/components/BrandName";
import { ContactSection } from "@/components/ContactSection";
import { SelectedWorkAccordion } from "@/components/SelectedWorkAccordion";
import { ServicesSection } from "@/components/ServicesSection";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  getPublicProjects,
  getPublicSiteSettings,
} from "@/lib/portfolio-data";

const STACK_STRIP = [
  "Next.js",
  "TypeScript",
  "Python",
  "C#",
  "PostgreSQL",
  "MySQL",
];

export default async function HomePage() {
  const [settings, projects] = await Promise.all([
    getPublicSiteSettings(),
    getPublicProjects(),
  ]);

  const frontEndSkills =
    settings.skills.frontEnd.length > 0
      ? settings.skills.frontEnd
      : ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js"];
  const backEndSkills =
    settings.skills.backEnd.length > 0
      ? settings.skills.backEnd
      : ["TypeScript", "Python", "C#", "APIs"];
  const dataSkills =
    settings.skills.data.length > 0
      ? settings.skills.data
      : ["PostgreSQL", "MySQL"];

  return (
    <div className="min-h-screen bg-outer px-2.5 py-2.5 text-ink sm:px-5 sm:py-5 lg:px-9 lg:py-9 xl:px-11 xl:py-11">
      {/* Subtly outlined inner black portfolio frame */}
      <div className="frame-grid-bg mx-auto flex min-h-[calc(100vh-2rem)] max-w-[1360px] flex-col border border-hairline-strong bg-frame shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
        <SiteHeader name={settings.name} />

        <main id="main-content" className="flex-1">
          {/* 1. LAYERED CAMPAIGN HERO */}
          <section
            aria-labelledby="hero-heading"
            className="relative overflow-hidden border-b border-hairline bg-frame"
          >
            {/* Localized deep-red glow behind lower torso */}
            <div
              aria-hidden="true"
              className="hero-crimson-glow pointer-events-none absolute inset-0"
            />

            {/* Subtle vertical guide lines inside hero */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden grid-cols-4 md:grid"
            >
              <div className="border-r border-hairline/40" />
              <div className="border-r border-hairline/40" />
              <div className="border-r border-hairline/40" />
              <div />
            </div>

            <div className="relative flex min-h-[540px] flex-col justify-end sm:min-h-[610px] lg:min-h-[675px] xl:min-h-[700px]">
              {/* Portrait layer: centered slightly right, full hair and face clear */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 top-3 flex items-end justify-center sm:top-4 md:pl-12 lg:top-2 lg:pl-20">
                <div className="relative h-full w-full max-w-[420px] sm:max-w-[520px] lg:max-w-[630px] xl:max-w-[660px]">
                  <Image
                    src={settings.portraitImage}
                    alt={settings.portraitAlt}
                    fill
                    priority
                    quality={95}
                    sizes="(max-width: 420px) 100vw, (max-width: 639px) 420px, (max-width: 1023px) 520px, (max-width: 1279px) 630px, 660px"
                    className="object-contain object-bottom select-none"
                  />
                </div>
              </div>

              {/* Subtle bottom vignette so overlapped white headline pops against suit */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-frame via-frame/70 to-transparent sm:h-64"
              />

              {/* Foreground overlapping display typography */}
              <div className="relative z-10 flex flex-col items-center px-4 pb-8 pt-64 text-center sm:px-8 sm:pb-10 sm:pt-72 lg:pb-11 lg:pt-80">
                <h1
                  id="hero-heading"
                  className="flex flex-col items-center leading-none"
                >
                  <span className="font-display text-[clamp(4.4rem,16vw,11.75rem)] font-extrabold uppercase leading-[0.82] tracking-[-0.02em] text-ink drop-shadow-[0_6px_28px_rgba(0,0,0,0.75)]">
                    OUSSAMA
                  </span>

                  <span className="mt-2.5 flex items-center gap-3 sm:mt-3 sm:gap-4">
                    <span
                      aria-hidden="true"
                      className="h-[2px] w-7 bg-crimson sm:w-10"
                    />
                    <span
                      lang="zh-Hans"
                      className="cjk-glyphs text-2xl text-ink sm:text-3xl lg:text-[2.15rem]"
                    >
                      莫泰
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-[2px] w-7 bg-crimson sm:w-10"
                    />
                  </span>
                </h1>

                <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.26em] text-muted sm:mt-3.5 sm:text-xs">
                  Full-Stack Web Developer
                </p>
              </div>
            </div>
          </section>

          {/* 2. RULED TECHNOLOGY STRIP */}
          <section
            aria-label="Core technologies"
            className="border-b border-hairline bg-surface/60"
          >
            <ul className="grid grid-cols-2 divide-x divide-y divide-hairline sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0">
              {STACK_STRIP.map((tech) => (
                <li
                  key={tech}
                  className="flex items-center justify-center px-4 py-4 font-mono text-xs font-medium uppercase tracking-[0.16em] text-muted"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </section>

          {/* 3. ASYMMETRIC ABOUT & GROUPED SKILLS */}
          <section
            id="about"
            aria-labelledby="about-heading"
            className="scroll-mt-6 border-b border-hairline"
          >
            <div className="grid grid-cols-1 gap-8 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:px-10 lg:py-24">
              {/* Narrow left label column */}
              <div className="lg:col-span-3">
                <p className="font-display text-sm font-extrabold uppercase tracking-[0.14em] text-ink">
                  <BrandName name={settings.name} cjkClassName="text-[0.9em]" />
                </p>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                  About <span className="text-crimson">Me</span>
                </p>
              </div>

              {/* Wide right content area */}
              <div className="lg:col-span-9">
                <h2
                  id="about-heading"
                  className="font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-5xl lg:text-[3.75rem]"
                >
                  <span className="text-ink">
                    I build websites, stores, and platforms{" "}
                  </span>
                  <span className="text-dim">
                    around how people actually use them.
                  </span>
                </h2>

                <div className="mt-12 grid grid-cols-1 gap-10 border-t border-hairline pt-10 md:grid-cols-12 lg:gap-12">
                  {/* Grouped skills with thin red rules */}
                  <div className="space-y-6 md:col-span-6">
                    <div>
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink">
                        Front End
                      </h3>
                      <div
                        aria-hidden="true"
                        className="mt-2 h-[1.5px] w-full bg-hairline"
                      >
                        <div className="h-full w-24 bg-crimson" />
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-muted">
                        {frontEndSkills.join(" · ")}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink">
                        Back End &amp; APIs
                      </h3>
                      <div
                        aria-hidden="true"
                        className="mt-2 h-[1.5px] w-full bg-hairline"
                      >
                        <div className="h-full w-24 bg-crimson" />
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-muted">
                        {backEndSkills.join(" · ")}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink">
                        Databases
                      </h3>
                      <div
                        aria-hidden="true"
                        className="mt-2 h-[1.5px] w-full bg-hairline"
                      >
                        <div className="h-full w-24 bg-crimson" />
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-muted">
                        {dataSkills.join(" · ")} · Relational Modeling
                      </p>
                    </div>
                  </div>

                  {/* Concise first-person bio */}
                  <div className="flex flex-col justify-between gap-6 md:col-span-6">
                    <div className="space-y-4">
                      <p className="text-sm leading-relaxed text-muted sm:text-[15px]">
                        I’m Oussama, a full-stack developer. I build business
                        websites, e-commerce stores, and custom platforms, from
                        the interface through to the backend and database. My
                        computer science background and work in international
                        trade shape how I approach a project. I start by
                        understanding how the business works and what people need
                        to do.
                      </p>
                      {settings.educationNote && (
                        <p className="border-l-2 border-crimson pl-3.5 text-xs leading-relaxed text-dim">
                          {settings.educationNote}
                        </p>
                      )}
                    </div>

                    <div>
                      <Link
                        href="#contact"
                        className="inline-flex items-center justify-center bg-crimson px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:bg-crimson-hover"
                      >
                        Talk About a Project
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4. SERVICES */}
          <ServicesSection projects={projects} />

          {/* 5. PORTFOLIO INTRODUCTION BANNER */}
          <section
            aria-label="Portfolio introduction"
            className="border-b border-hairline bg-frame"
          >
            <div className="bg-frame">
              <Image
                src="/portfolio/work/work-intro.webp"
                alt=""
                width={1840}
                height={855}
                sizes="(max-width: 1360px) 100vw, 1360px"
                className="block h-auto w-full"
              />
            </div>

            <div className="flex flex-col items-start justify-between gap-4 border-t border-hairline bg-surface px-5 py-4 sm:flex-row sm:items-center sm:px-8 sm:py-5 lg:px-10">
              <p className="text-sm font-medium tracking-[0.04em] text-ink sm:text-base">
                Websites, storefronts, and web apps
              </p>

              <Link
                href="#work"
                className="group inline-flex items-center gap-2 border border-hairline-strong bg-frame px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:border-crimson hover:bg-crimson focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
              >
                <span>Explore Selected Work</span>
                <ArrowDownRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:translate-y-0.5 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </section>

          {/* 6. SELECTED WORK ACCORDION */}
          <section
            id="work"
            aria-labelledby="work-heading"
            className="scroll-mt-10 bg-frame"
          >
            <div className="px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
              <div className="pb-8 sm:pb-10 lg:pb-12">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-crimson">
                  Portfolio
                </p>
                <h2
                  id="work-heading"
                  className="mt-2 font-display text-4xl font-extrabold uppercase leading-[0.94] tracking-tight text-ink sm:text-5xl lg:text-6xl"
                >
                  Selected Work
                </h2>
              </div>

              <SelectedWorkAccordion projects={projects} />
            </div>
          </section>

          {/* 7. CONTACT */}
          <ContactSection contact={settings.contact} />
        </main>

        <SiteFooter name={settings.name} />
      </div>
    </div>
  );
}
