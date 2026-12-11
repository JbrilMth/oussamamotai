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
import {
  formatMessage,
  type AppLocale,
  type Messages,
} from "@/lib/i18n";
import type {
  ExternalLinkKind,
  MediaKind,
  Project,
  ProjectInput,
  ProjectStatus,
} from "@/lib/types";
import { slugifyTitle } from "@/lib/validation";
import { uploadAdminImage } from "./upload-client";

interface ProjectEditorProps {
  project: Project | null;
  locale: AppLocale;
  messages: Messages;
  onSaved: (project: Project, message: string) => void;
  onCancel: () => void;
}

export function ProjectEditor({
  project,
  locale,
  messages,
  onSaved,
  onCancel,
}: ProjectEditorProps) {
  const isNew = !project;
  const t = messages.admin.editor;
  const adminT = messages.admin;

  const [title, setTitle] = useState(project?.title ?? "");
  const [titleZh, setTitleZh] = useState(project?.titleZh ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [allowSlugEdit, setAllowSlugEdit] = useState(false);
  const [category, setCategory] = useState(project?.category ?? "");
  const [summary, setSummary] = useState(project?.summary ?? "");
  const [summaryZh, setSummaryZh] = useState(project?.summaryZh ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [descriptionZh, setDescriptionZh] = useState(
    project?.descriptionZh ?? ""
  );
  const [highlightsText, setHighlightsText] = useState(
    (project?.highlights ?? []).join("\n")
  );
  const [highlightsZhText, setHighlightsZhText] = useState(
    (project?.highlightsZh ?? []).join("\n")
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
  const [altZh, setAltZh] = useState(project?.altZh ?? "");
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

  const statusText = project
    ? project.status === "published"
      ? adminT.statusPublished
      : project.status === "archived"
        ? adminT.statusArchived
        : adminT.statusDraft
    : "";

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setError(null);
    setUploadProgress(5);

    try {
      const result = await uploadAdminImage(file, (pct) =>
        setUploadProgress(pct)
      );
      setPreviewImage(result.url);
      setPreviewWidth(result.width);
      setPreviewHeight(result.height);
      setMediaKind("website-screenshot");
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : t.saveFailed);
    } finally {
      setUploadProgress(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function submitWithStatus(targetStatus: ProjectStatus) {
    setError(null);
    setErrorField(null);
    setSaving(true);

    const highlights = highlightsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const highlightsZh = highlightsZhText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const technologies = technologiesText
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const payload: ProjectInput = {
      title: title.trim(),
      titleZh: titleZh.trim() || null,
      category: category.trim(),
      summary: summary.trim(),
      summaryZh: summaryZh.trim(),
      description: description.trim(),
      descriptionZh: descriptionZh.trim(),
      highlights,
      highlightsZh,
      technologies,
      mediaKind,
      previewImage,
      previewWidth,
      previewHeight,
      alt: alt.trim(),
      altZh: altZh.trim(),
      externalUrl: externalUrl.trim() || null,
      externalLinkKind: externalUrl.trim() ? externalLinkKind : null,
      status: targetStatus,
    };

    if (isNew && slug.trim()) {
      payload.slug = slug.trim();
    } else if (
      !isNew &&
      allowSlugEdit &&
      slug.trim() &&
      slug.trim() !== project.slug
    ) {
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
        setError(data.error || t.saveFailed);
        setErrorField(data.field ?? null);
        setSaving(false);
        return;
      }

      const displayTitle =
        locale === "zh-CN" && data.project.titleZh
          ? data.project.titleZh
          : data.project.title;

      const template =
        targetStatus === "published"
          ? project?.status === "published"
            ? t.updatedLiveNotice
            : t.publishedNotice
          : targetStatus === "archived"
            ? t.archivedNotice
            : t.savedDraftNotice;

      onSaved(data.project, formatMessage(template, { title: displayTitle }));
    } catch {
      setError(adminT.networkError);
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
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-rule bg-panel text-muted transition-colors hover:border-amber hover:text-ink"
            aria-label={t.backAria}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-amber">
              {isNew
                ? t.newProjectEyebrow
                : formatMessage(t.editingEyebrow, { status: statusText })}
            </p>
            <h2 className="text-xl font-semibold text-ink">
              {isNew
                ? t.newProjectTitle
                : locale === "zh-CN" && project.titleZh
                  ? project.titleZh
                  : project.title}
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
                ? t.openDemoLink
                : t.openLiveSite}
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
          void submitWithStatus(
            project?.status === "published" ? "published" : "draft"
          );
        }}
        className="grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* Main fields */}
        <div className="space-y-6 lg:col-span-7">
          {/* English & shared fields */}
          <div className="space-y-4 border border-rule bg-panel p-5 sm:p-6">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber">
              {t.englishSection}
            </h3>

            <div>
              <label
                htmlFor="proj-title"
                className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
              >
                {t.projectTitleEn} <span className="text-amber">*</span>
              </label>
              <input
                id="proj-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.projectTitleEnPlaceholder}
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
                  {t.slugLabel}
                </label>
                {!isNew && (
                  <button
                    type="button"
                    onClick={() => setAllowSlugEdit((prev) => !prev)}
                    className="cursor-pointer text-xs text-amber hover:underline"
                  >
                    {allowSlugEdit ? t.keepSlug : t.changeSlug}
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
                  {t.categoryLabel}
                </label>
                <input
                  id="proj-category"
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder={t.categoryPlaceholder}
                  className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="proj-media-kind"
                  className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
                >
                  {t.mediaKindLabel}
                </label>
                <select
                  id="proj-media-kind"
                  value={mediaKind}
                  onChange={(e) => setMediaKind(e.target.value as MediaKind)}
                  className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink focus:border-amber focus:outline-none"
                >
                  <option value="website-screenshot">
                    {t.mediaWebsiteScreenshot}
                  </option>
                  <option value="project-artwork">
                    {t.mediaConceptArtwork}
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="proj-summary"
                className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
              >
                {t.summaryEnLabel}
              </label>
              <textarea
                id="proj-summary"
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder={t.summaryEnPlaceholder}
                className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
              />
            </div>

            {/* Simplified Chinese copy */}
            <div className="space-y-4 border-t border-rule pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber">
                {t.chineseSection}
              </h3>

              <div>
                <label
                  htmlFor="proj-title-zh"
                  className="block text-xs font-medium tracking-[0.06em] text-muted"
                >
                  {t.projectTitleZh}
                </label>
                <input
                  id="proj-title-zh"
                  type="text"
                  lang="zh-CN"
                  value={titleZh}
                  onChange={(e) => setTitleZh(e.target.value)}
                  placeholder={t.projectTitleZhPlaceholder}
                  className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
                />
                <p className="mt-1 text-xs text-muted/80">
                  {t.projectTitleZhHint}
                </p>
              </div>

              <div>
                <label
                  htmlFor="proj-summary-zh"
                  className="block text-xs font-medium tracking-[0.06em] text-muted"
                >
                  {t.summaryZhLabel}
                </label>
                <textarea
                  id="proj-summary-zh"
                  rows={2}
                  lang="zh-CN"
                  value={summaryZh}
                  onChange={(e) => setSummaryZh(e.target.value)}
                  placeholder={t.summaryZhPlaceholder}
                  className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Live / Demo URL */}
          <div className="space-y-4 border border-rule bg-panel p-5 sm:p-6">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber">
              {t.urlSection}
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="proj-url"
                  className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
                >
                  {t.externalUrlLabel}
                </label>
                <input
                  id="proj-url"
                  type="url"
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  placeholder={t.externalUrlPlaceholder}
                  aria-invalid={errorField === "externalUrl"}
                  className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="proj-link-kind"
                  className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
                >
                  {t.linkKindLabel}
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
                  <option value="live-site">{t.linkLiveSite}</option>
                  <option value="demo">{t.linkDemo}</option>
                </select>
              </div>
            </div>
            <p className="text-xs text-muted">{t.urlHint}</p>
          </div>

          {/* Optional longer details (EN + ZH) */}
          <div className="space-y-4 border border-rule bg-panel p-5 sm:p-6">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber">
              {t.detailsSection}
            </h3>

            <div>
              <label
                htmlFor="proj-desc"
                className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
              >
                {t.descriptionEnLabel}
              </label>
              <textarea
                id="proj-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t.descriptionEnPlaceholder}
                className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="proj-desc-zh"
                className="block text-xs font-medium tracking-[0.06em] text-muted"
              >
                {t.descriptionZhLabel}
              </label>
              <textarea
                id="proj-desc-zh"
                rows={3}
                lang="zh-CN"
                value={descriptionZh}
                onChange={(e) => setDescriptionZh(e.target.value)}
                placeholder={t.descriptionZhPlaceholder}
                className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="proj-highlights"
                  className="block text-xs font-medium uppercase tracking-[0.1em] text-muted"
                >
                  {t.highlightsEnLabel}
                </label>
                <textarea
                  id="proj-highlights"
                  rows={4}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="proj-highlights-zh"
                  className="block text-xs font-medium tracking-[0.06em] text-muted"
                >
                  {t.highlightsZhLabel}
                </label>
                <textarea
                  id="proj-highlights-zh"
                  rows={4}
                  lang="zh-CN"
                  value={highlightsZhText}
                  onChange={(e) => setHighlightsZhText(e.target.value)}
                  className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="proj-tech"
                className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
              >
                {t.technologiesLabel}
              </label>
              <input
                id="proj-tech"
                type="text"
                value={technologiesText}
                onChange={(e) => setTechnologiesText(e.target.value)}
                placeholder={t.technologiesPlaceholder}
                className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Right column: preview image + bilingual alt text + actions */}
        <div className="space-y-6 lg:col-span-5">
          <div className="space-y-4 border border-rule bg-panel p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber">
                {t.previewSection}
              </h3>
              <span className="text-[11px] text-muted">{t.previewSpec}</span>
            </div>

            {previewImage ? (
              mediaKind === "website-screenshot" ? (
                <div className="w-full border border-rule bg-page">
                  <Image
                    src={previewImage}
                    alt={alt || title || t.previewSection}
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
                    alt={alt || title || t.previewSection}
                    fill
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-cover object-center"
                    unoptimized={previewImage.startsWith("/api/uploads/")}
                  />
                </div>
              )
            ) : (
              <div className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 border border-rule bg-page text-muted">
                <ImagePlus
                  className="h-8 w-8 text-muted/60"
                  aria-hidden="true"
                />
                <span className="text-xs">{t.noPreviewUploaded}</span>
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
                <span>{previewImage ? t.replaceImage : t.uploadImage}</span>
              </label>

              {previewImage && (
                <button
                  type="button"
                  onClick={() => {
                    setPreviewImage(null);
                    setPreviewWidth(null);
                    setPreviewHeight(null);
                  }}
                  className="cursor-pointer text-xs text-muted hover:text-red-300"
                >
                  {t.removeImage}
                </button>
              )}
            </div>

            {uploadProgress !== null && (
              <div className="space-y-1.5" role="status" aria-live="polite">
                <div className="flex items-center justify-between text-xs text-amber">
                  <span>{t.uploadingProgress}</span>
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
                className="block text-xs font-medium uppercase tracking-[0.1em] text-muted"
              >
                {t.altEnLabel}{" "}
                <span className="text-amber">{t.requiredToPublish}</span>
              </label>
              <textarea
                id="proj-alt"
                rows={2}
                value={alt}
                onChange={(e) => setAlt(e.target.value)}
                placeholder={t.altEnPlaceholder}
                aria-invalid={errorField === "alt"}
                className="mt-2 block w-full border border-rule bg-page px-3.5 py-2 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none aria-[invalid=true]:border-red-500"
              />
            </div>

            <div>
              <label
                htmlFor="proj-alt-zh"
                className="block text-xs font-medium tracking-[0.06em] text-muted"
              >
                {t.altZhLabel}{" "}
                <span className="text-amber">{t.requiredToPublish}</span>
              </label>
              <textarea
                id="proj-alt-zh"
                rows={2}
                lang="zh-CN"
                value={altZh}
                onChange={(e) => setAltZh(e.target.value)}
                placeholder={t.altZhPlaceholder}
                aria-invalid={errorField === "altZh"}
                className="mt-2 block w-full border border-rule bg-page px-3.5 py-2 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none aria-[invalid=true]:border-red-500"
              />
            </div>
          </div>

          {/* Save & publish actions */}
          <div className="space-y-3 border border-rule bg-panel p-5 sm:p-6">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber">
              {t.publicationActions}
            </h3>

            {project?.status === "published" ? (
              <button
                type="button"
                disabled={saving || uploadProgress !== null}
                onClick={() => void submitWithStatus("published")}
                className="flex w-full cursor-pointer items-center justify-center gap-2 border border-amber bg-amber px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-page transition-colors hover:bg-amber-hover disabled:opacity-50"
              >
                {saving ? (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Check className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{t.saveLiveSite}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={saving || uploadProgress !== null}
                onClick={() => void submitWithStatus("published")}
                className="flex w-full cursor-pointer items-center justify-center gap-2 border border-amber bg-amber px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-page transition-colors hover:bg-amber-hover disabled:opacity-50"
              >
                {saving ? (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{t.publishProject}</span>
              </button>
            )}

            <button
              type="button"
              disabled={saving || uploadProgress !== null}
              onClick={() => void submitWithStatus("draft")}
              className="flex w-full cursor-pointer items-center justify-center gap-2 border border-rule bg-page px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-ink transition-colors hover:border-amber hover:text-amber disabled:opacity-50"
            >
              <span>
                {project?.status === "published"
                  ? t.unpublishToDraft
                  : t.saveDraft}
              </span>
            </button>

            {!isNew && project.status !== "archived" && (
              <button
                type="button"
                disabled={saving || uploadProgress !== null}
                onClick={() => void submitWithStatus("archived")}
                className="flex w-full cursor-pointer items-center justify-center gap-2 border border-rule bg-page px-4 py-2.5 text-xs font-medium text-muted transition-colors hover:border-red-400/60 hover:text-red-300 disabled:opacity-50"
              >
                <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.archiveProject}</span>
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
