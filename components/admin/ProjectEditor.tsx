"use client";

import Image from "next/image";
import {
  Archive,
  ArrowLeft,
  Check,
  ExternalLink,
  ImagePlus,
  Loader2,
  Send,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import type {
  ExternalLinkKind,
  MediaKind,
  Project,
  ProjectInput,
  ProjectStatus,
} from "@/lib/types";
import { slugifyTitle } from "@/lib/validation";

interface ProjectEditorProps {
  project: Project | null;
  onSaved: (project: Project, message: string) => void;
  onCancel: () => void;
}

export function ProjectEditor({
  project,
  onSaved,
  onCancel,
}: ProjectEditorProps) {
  const isNew = !project;

  const [title, setTitle] = useState(project?.title ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [allowSlugEdit, setAllowSlugEdit] = useState(false);
  const [category, setCategory] = useState(project?.category ?? "");
  const [summary, setSummary] = useState(project?.summary ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [highlightsText, setHighlightsText] = useState(
    (project?.highlights ?? []).join("\n")
  );
  const [technologiesText, setTechnologiesText] = useState(
    (project?.technologies ?? []).join(", ")
  );
  const [mediaKind, setMediaKind] = useState<MediaKind>(
    project?.mediaKind ?? "website-screenshot"
  );
  const [previewImage, setPreviewImage] = useState<string | null>(
    project?.previewImage ?? null
  );
  const [previewWidth, setPreviewWidth] = useState<number | null>(
    project?.previewWidth ?? null
  );
  const [previewHeight, setPreviewHeight] = useState<number | null>(
    project?.previewHeight ?? null
  );
  const [alt, setAlt] = useState(project?.alt ?? "");
  const [externalUrl, setExternalUrl] = useState(project?.externalUrl ?? "");
  const [externalLinkKind, setExternalLinkKind] = useState<ExternalLinkKind>(
    project?.externalLinkKind ?? "live-site"
  );

  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const derivedSlug = isNew
    ? slug.trim() || slugifyTitle(title)
    : allowSlugEdit
      ? slug.trim() || project.slug
      : project.slug;

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setError(null);
    setUploadProgress(5);

    const formData = new FormData();
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/upload");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const pct = Math.max(
          5,
          Math.min(95, Math.round((event.loaded / event.total) * 100))
        );
        setUploadProgress(pct);
      }
    };

    xhr.onload = () => {
      setUploadProgress(null);
      try {
        const data = JSON.parse(xhr.responseText) as {
          url?: string;
          width?: number;
          height?: number;
          error?: string;
        };
        if (xhr.status >= 200 && xhr.status < 300 && data.url) {
          setPreviewImage(data.url);
          setPreviewWidth(typeof data.width === "number" ? data.width : null);
          setPreviewHeight(
            typeof data.height === "number" ? data.height : null
          );
          // Default replaced/uploaded previews to Website Screenshot so full pages are never cropped
          setMediaKind("website-screenshot");
          if (fileInputRef.current) fileInputRef.current.value = "";
        } else {
          setUploadError(data.error || "Image upload failed.");
        }
      } catch {
        setUploadError("Unexpected server response during upload.");
      }
    };

    xhr.onerror = () => {
      setUploadProgress(null);
      setUploadError("Network error while uploading image.");
    };

    xhr.send(formData);
  }

  async function submitWithStatus(targetStatus: ProjectStatus) {
    setError(null);
    setErrorField(null);
    setSaving(true);

    const highlights = highlightsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const technologies = technologiesText
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const payload: ProjectInput = {
      title: title.trim(),
      category: category.trim(),
      summary: summary.trim(),
      description: description.trim(),
      highlights,
      technologies,
      mediaKind,
      previewImage,
      previewWidth,
      previewHeight,
      alt: alt.trim(),
      externalUrl: externalUrl.trim() || null,
      externalLinkKind: externalUrl.trim() ? externalLinkKind : null,
      status: targetStatus,
    };

    if (isNew && slug.trim()) {
      payload.slug = slug.trim();
    } else if (!isNew && allowSlugEdit && slug.trim() && slug.trim() !== project.slug) {
      payload.slug = slug.trim();
    }

    try {
      const endpoint = isNew
        ? "/api/admin/projects"
        : `/api/admin/projects/${project.id}`;
      const method = isNew ? "POST" : "PATCH";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        project?: Project;
        error?: string;
        field?: string;
      };

      if (!res.ok || !data.project) {
        setError(data.error || "Could not save project.");
        setErrorField(data.field ?? null);
        setSaving(false);
        return;
      }

      const actionWord =
        targetStatus === "published"
          ? project?.status === "published"
            ? "Updated and revalidated live project"
            : "Published project to live portfolio"
          : targetStatus === "archived"
            ? "Archived project"
            : "Saved draft";

      onSaved(data.project, `${actionWord}: ${data.project.title}`);
    } catch {
      setError("Network error while saving project.");
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-9 w-9 items-center justify-center border border-rule bg-panel text-muted transition-colors hover:border-amber hover:text-ink"
            aria-label="Back to projects list"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-amber">
              {isNew ? "New project" : `Editing · ${project.status}`}
            </p>
            <h2 className="text-xl font-semibold text-ink">
              {isNew ? "Add portfolio project" : project.title}
            </h2>
          </div>
        </div>

        {!isNew && project.externalUrl && (
          <a
            href={project.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 border border-rule bg-panel px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-amber hover:text-amber"
          >
            <span>
              {project.externalLinkKind === "demo"
                ? "Open demo link"
                : "Open live site"}
            </span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submitWithStatus(project?.status === "published" ? "published" : "draft");
        }}
        className="grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* Main fields */}
        <div className="space-y-6 lg:col-span-7">
          {/* Title & slug */}
          <div className="border border-rule bg-panel p-5 sm:p-6 space-y-4">
            <div>
              <label
                htmlFor="proj-title"
                className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
              >
                Project title <span className="text-amber">*</span>
              </label>
              <input
                id="proj-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Atlas Commerce"
                aria-invalid={errorField === "title"}
                className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="proj-slug"
                  className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
                >
                  URL slug
                </label>
                {!isNew && (
                  <button
                    type="button"
                    onClick={() => setAllowSlugEdit((prev) => !prev)}
                    className="text-xs text-amber hover:underline"
                  >
                    {allowSlugEdit ? "Keep existing slug" : "Change slug"}
                  </button>
                )}
              </div>

              {isNew || allowSlugEdit ? (
                <input
                  id="proj-slug"
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder={slugifyTitle(title || "project-name")}
                  className="mt-2 block w-full border border-rule bg-page px-3.5 py-2 font-mono text-xs text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
                />
              ) : (
                <p className="mt-2 border border-rule/70 bg-page/60 px-3.5 py-2 font-mono text-xs text-muted">
                  {derivedSlug}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="proj-category"
                  className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
                >
                  Category
                </label>
                <input
                  id="proj-category"
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="E-commerce, Brand website, Web app…"
                  className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="proj-media-kind"
                  className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
                >
                  Preview display style
                </label>
                <select
                  id="proj-media-kind"
                  value={mediaKind}
                  onChange={(e) => setMediaKind(e.target.value as MediaKind)}
                  className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink focus:border-amber focus:outline-none"
                >
                  <option value="website-screenshot">
                    Website Screenshot (full uncropped page)
                  </option>
                  <option value="project-artwork">
                    Concept Artwork (editorial crop)
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="proj-summary"
                className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
              >
                Short summary (shown on homepage card)
              </label>
              <textarea
                id="proj-summary"
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="One concise sentence explaining what the project is."
                className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
              />
            </div>
          </div>

          {/* Live / Demo URL */}
          <div className="border border-rule bg-panel p-5 sm:p-6 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber">
              Live website or demo link
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="proj-url"
                  className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
                >
                  External HTTPS URL (optional)
                </label>
                <input
                  id="proj-url"
                  type="url"
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  placeholder="https://example.com"
                  aria-invalid={errorField === "externalUrl"}
                  className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="proj-link-kind"
                  className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
                >
                  Public button label
                </label>
                <select
                  id="proj-link-kind"
                  value={externalLinkKind}
                  onChange={(e) =>
                    setExternalLinkKind(e.target.value as ExternalLinkKind)
                  }
                  disabled={!externalUrl.trim()}
                  className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink focus:border-amber focus:outline-none disabled:opacity-50"
                >
                  <option value="live-site">View live site</option>
                  <option value="demo">View demo</option>
                </select>
              </div>
            </div>
            <p className="text-xs text-muted">
              Clicking the project card, image, or title on the homepage opens
              this URL in a new tab. Leave blank to display the card without a
              link.
            </p>
          </div>

          {/* Optional longer details */}
          <div className="border border-rule bg-panel p-5 sm:p-6 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber">
              Project details page (optional)
            </h3>

            <div>
              <label
                htmlFor="proj-desc"
                className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
              >
                Longer description
              </label>
              <textarea
                id="proj-desc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the concept, user flow, and architecture."
                className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="proj-highlights"
                className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
              >
                Supported features / highlights (one per line)
              </label>
              <textarea
                id="proj-highlights"
                rows={4}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                placeholder={"Collection browsing\nProduct detail pages\nCheckout flow"}
                className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="proj-tech"
                className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
              >
                Technologies (comma-separated)
              </label>
              <input
                id="proj-tech"
                type="text"
                value={technologiesText}
                onChange={(e) => setTechnologiesText(e.target.value)}
                placeholder="Next.js, TypeScript, PostgreSQL"
                className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Right column: preview image + actions */}
        <div className="space-y-6 lg:col-span-5">
          <div className="border border-rule bg-panel p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber">
                Preview image
              </h3>
              <span className="text-[11px] text-muted">
                WebP, PNG, JPEG · Max 8 MB
              </span>
            </div>

            {previewImage ? (
              mediaKind === "website-screenshot" ? (
                <div className="w-full border border-rule bg-page">
                  <Image
                    src={previewImage}
                    alt={alt || title || "Project preview"}
                    width={previewWidth ?? 1888}
                    height={previewHeight ?? 890}
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="block h-auto w-full"
                    unoptimized={previewImage.startsWith("/api/uploads/")}
                  />
                </div>
              ) : (
                <div className="relative aspect-[16/10] w-full overflow-hidden border border-rule bg-page">
                  <Image
                    src={previewImage}
                    alt={alt || title || "Project preview"}
                    fill
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-cover object-center"
                    unoptimized={previewImage.startsWith("/api/uploads/")}
                  />
                </div>
              )
            ) : (
              <div className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 border border-rule bg-page text-muted">
                <ImagePlus className="h-8 w-8 text-muted/60" aria-hidden="true" />
                <span className="text-xs">No preview image uploaded yet</span>
              </div>
            )}

            <input
              ref={fileInputRef}
              id="proj-image-file"
              type="file"
              accept="image/webp,image/png,image/jpeg"
              onChange={handleFileChange}
              className="sr-only"
            />

            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="proj-image-file"
                className="inline-flex cursor-pointer items-center gap-2 border border-rule bg-page px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-ink transition-colors hover:border-amber hover:text-amber"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{previewImage ? "Replace image" : "Upload preview"}</span>
              </label>

              {previewImage && (
                <button
                  type="button"
                  onClick={() => {
                    setPreviewImage(null);
                    setPreviewWidth(null);
                    setPreviewHeight(null);
                  }}
                  className="text-xs text-muted hover:text-red-300"
                >
                  Remove
                </button>
              )}
            </div>

            {uploadProgress !== null && (
              <div className="space-y-1.5" role="status" aria-live="polite">
                <div className="flex items-center justify-between text-xs text-amber">
                  <span>Uploading &amp; verifying image…</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-1.5 w-full bg-page">
                  <div
                    className="h-full bg-amber transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {uploadError && (
              <p role="alert" className="text-xs text-red-300">
                {uploadError}
              </p>
            )}

            <div>
              <label
                htmlFor="proj-alt"
                className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
              >
                Descriptive alt text{" "}
                <span className="text-amber">(required to publish)</span>
              </label>
              <textarea
                id="proj-alt"
                rows={2}
                value={alt}
                onChange={(e) => setAlt(e.target.value)}
                placeholder="Describe what is shown in the preview image for screen readers."
                aria-invalid={errorField === "alt"}
                className="mt-2 block w-full border border-rule bg-page px-3.5 py-2 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
              />
            </div>
          </div>

          {/* Save & publish actions */}
          <div className="border border-rule bg-panel p-5 sm:p-6 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber">
              Publication actions
            </h3>

            {project?.status === "published" ? (
              <button
                type="button"
                disabled={saving || uploadProgress !== null}
                onClick={() => void submitWithStatus("published")}
                className="flex w-full items-center justify-center gap-2 border border-amber bg-amber px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-page transition-colors hover:bg-amber-hover disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Check className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Save &amp; update live site</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={saving || uploadProgress !== null}
                onClick={() => void submitWithStatus("published")}
                className="flex w-full items-center justify-center gap-2 border border-amber bg-amber px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-page transition-colors hover:bg-amber-hover disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Publish project</span>
              </button>
            )}

            <button
              type="button"
              disabled={saving || uploadProgress !== null}
              onClick={() => void submitWithStatus("draft")}
              className="flex w-full items-center justify-center gap-2 border border-rule bg-page px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-ink transition-colors hover:border-amber hover:text-amber disabled:opacity-50"
            >
              <span>
                {project?.status === "published"
                  ? "Unpublish to draft"
                  : "Save as draft"}
              </span>
            </button>

            {!isNew && project.status !== "archived" && (
              <button
                type="button"
                disabled={saving || uploadProgress !== null}
                onClick={() => void submitWithStatus("archived")}
                className="flex w-full items-center justify-center gap-2 border border-rule bg-page px-4 py-2.5 text-xs font-medium text-muted transition-colors hover:border-red-400/60 hover:text-red-300 disabled:opacity-50"
              >
                <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Archive project (keep record)</span>
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
