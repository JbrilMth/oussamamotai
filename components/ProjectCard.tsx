import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/types";
import { getSafeExternalHref } from "@/lib/validation";

export function ProjectCard({ project }: { project: Project }) {
  const safeExternalUrl = getSafeExternalHref(project.externalUrl);
  const externalActionLabel =
    project.externalLinkKind === "demo" ? "View demo" : "View live site";
  const isScreenshot = project.mediaKind === "website-screenshot";
  const mediaLabel = isScreenshot ? "Website Screenshot" : "Concept Artwork";

  const cardInner = (
    <>
      {/* Top micro-bar matching the editorial gallery frame */}
      <div className="mb-2.5 flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em]">
        <span className="font-semibold text-ink/90">
          {project.category || "Project"}
        </span>
        <span className="font-mono text-[10px] text-dim">{mediaLabel}</span>
      </div>

      {/* Media area: full uncropped natural flow for website screenshots; framed crop only for concept artwork */}
      {project.previewImage ? (
        isScreenshot ? (
          <div
            className={`w-full border border-hairline bg-surface ${
              safeExternalUrl
                ? "transition-colors group-hover:border-crimson/70"
                : ""
            }`}
          >
            <Image
              src={project.previewImage}
              alt={project.alt || project.title}
              width={project.previewWidth ?? 1888}
              height={project.previewHeight ?? 890}
              sizes="(max-width: 767px) 100vw, (max-width: 1360px) 48vw, 620px"
              className="block h-auto w-full"
              unoptimized={project.previewImage.startsWith("/api/uploads/")}
            />
          </div>
        ) : (
          <div
            className={`relative aspect-[16/10] w-full overflow-hidden border border-hairline bg-surface ${
              safeExternalUrl
                ? "transition-colors group-hover:border-crimson/70"
                : ""
            }`}
          >
            <div className="relative h-full w-full overflow-hidden bg-frame">
              <Image
                src={project.previewImage}
                alt={project.alt || project.title}
                fill
                sizes="(max-width: 767px) 100vw, (max-width: 1360px) 48vw, 620px"
                className={`object-cover object-center ${
                  safeExternalUrl
                    ? "transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    : ""
                }`}
                unoptimized={project.previewImage.startsWith("/api/uploads/")}
              />
            </div>
          </div>
        )
      ) : (
        <div className="flex aspect-[16/10] w-full items-center justify-center border border-hairline bg-surface text-xs uppercase tracking-[0.14em] text-dim">
          Preview unavailable
        </div>
      )}

      {/* Below-image caption block */}
      <div className="mt-3.5 flex flex-1 flex-col justify-between gap-3 border-b border-hairline pb-6">
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <h3
              className={`font-display text-2xl font-extrabold uppercase leading-none tracking-wide text-ink sm:text-[1.75rem] ${
                safeExternalUrl
                  ? "transition-colors group-hover:text-crimson"
                  : ""
              }`}
            >
              {project.title}
            </h3>

            {safeExternalUrl && (
              <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-crimson transition-colors group-hover:text-crimson-hover">
                <span>{externalActionLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            )}
          </div>

          {project.summary && (
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {project.summary}
            </p>
          )}
        </div>
      </div>
    </>
  );

  if (safeExternalUrl) {
    return (
      <article className="flex flex-col">
        <a
          href={safeExternalUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.title} — ${externalActionLabel} (opens in new tab)`}
          className="group flex flex-1 flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson"
        >
          {cardInner}
        </a>
      </article>
    );
  }

  return <article className="flex flex-col">{cardInner}</article>;
}
