"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  Eye,
  FolderKanban,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Settings,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  BRAND_NAME,
  formatMessage,
  getLocalizedProjectView,
  getMessages,
  localeToSlug,
  type AppLocale,
} from "@/lib/i18n";
import type { Project, ProjectStatus, SiteSettings } from "@/lib/types";
import { BrandName } from "../BrandName";
import { LanguageSwitcher } from "../LanguageSwitcher";
import { ContactSettingsForm } from "./ContactSettingsForm";
import { ProjectEditor } from "./ProjectEditor";

type AdminTab = "projects" | "contact";
type StatusFilter = "all" | ProjectStatus;

export function AdminDashboard({
  ownerEmail,
  initialProjects,
  initialSettings,
  initialLocale,
}: {
  ownerEmail: string;
  initialProjects: Project[];
  initialSettings: SiteSettings;
  initialLocale: AppLocale;
}) {
  const router = useRouter();
  const [locale, setLocale] = useState<AppLocale>(initialLocale);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [activeTab, setActiveTab] = useState<AdminTab>("projects");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [editingMode, setEditingMode] = useState<"none" | "new" | string>(
    "none"
  );
  const [previewDraft, setPreviewDraft] = useState<Project | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);

  const messages = getMessages(locale);
  const t = messages.admin;
  const liveSiteHref = `/${localeToSlug(locale)}`;

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const counts = {
    all: projects.length,
    published: projects.filter((p) => p.status === "published").length,
    draft: projects.filter((p) => p.status === "draft").length,
    archived: projects.filter((p) => p.status === "archived").length,
  };

  const filteredProjects =
    statusFilter === "all"
      ? projects
      : projects.filter((p) => p.status === statusFilter);

  const editingProject =
    editingMode === "none" || editingMode === "new"
      ? null
      : projects.find((p) => p.id === editingMode) ?? null;

  function statusLabel(status: ProjectStatus): string {
    if (status === "published") return t.statusPublished;
    if (status === "archived") return t.statusArchived;
    return t.statusDraft;
  }

  function showNotice(msg: string) {
    setErrorBanner(null);
    setNotice(msg);
  }

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.refresh();
  }

  function handleProjectSaved(saved: Project, message: string) {
    setProjects((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      const next = exists
        ? prev.map((p) => (p.id === saved.id ? saved : p))
        : [...prev, saved];
      return [...next].sort((a, b) => a.order - b.order);
    });
    setEditingMode("none");
    showNotice(message);
  }

  async function handleArchiveOrRestore(project: Project) {
    const nextStatus: ProjectStatus =
      project.status === "archived" ? "draft" : "archived";
    const localized = getLocalizedProjectView(project, locale);
    setErrorBanner(null);

    try {
      const res = await fetch(`/api/admin/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: project.title,
          status: nextStatus,
        }),
      });
      const data = (await res.json()) as { project?: Project; error?: string };
      if (!res.ok || !data.project) {
        setErrorBanner(data.error || t.statusUpdateError);
        return;
      }
      setProjects((prev) =>
        prev.map((p) => (p.id === data.project!.id ? data.project! : p))
      );
      showNotice(
        formatMessage(
          nextStatus === "archived" ? t.archivedNotice : t.restoredNotice,
          { title: localized.title }
        )
      );
    } catch {
      setErrorBanner(t.networkError);
    }
  }

  async function handleMove(projectId: string, direction: -1 | 1) {
    const currentIndex = projects.findIndex((p) => p.id === projectId);
    const targetIndex = currentIndex + direction;
    if (
      currentIndex < 0 ||
      targetIndex < 0 ||
      targetIndex >= projects.length
    ) {
      return;
    }

    const reordered = [...projects];
    const [moved] = reordered.splice(currentIndex, 1);
    reordered.splice(targetIndex, 0, moved);
    const withOrders = reordered.map((p, idx) => ({ ...p, order: idx + 1 }));

    setProjects(withOrders);
    setReordering(true);
    setErrorBanner(null);

    try {
      const res = await fetch("/api/admin/projects/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: withOrders.map((p) => p.id) }),
      });
      const data = (await res.json()) as { projects?: Project[]; error?: string };
      if (!res.ok || !data.projects) {
        setErrorBanner(data.error || t.reorderError);
        setProjects(projects);
      } else {
        setProjects(data.projects);
        showNotice(t.reorderedNotice);
      }
    } catch {
      setErrorBanner(t.networkError);
      setProjects(projects);
    } finally {
      setReordering(false);
    }
  }

  const localizedPreview = previewDraft
    ? getLocalizedProjectView(previewDraft, locale)
    : null;

  return (
    <div className="min-h-screen bg-page text-ink">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-rule bg-page/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/admin"
              onClick={() => {
                setActiveTab("projects");
                setEditingMode("none");
              }}
              className="text-sm font-semibold text-ink"
            >
              <BrandName name={BRAND_NAME} />
              <span className="ml-2 border border-rule bg-panel px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-amber">
                {t.badge}
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <LanguageSwitcher
              locale={locale}
              messages={messages}
              idPrefix="admin-lang"
              onChangeLocale={setLocale}
            />

            <Link
              href={liveSiteHref}
              target="_blank"
              className="hidden items-center gap-1.5 border border-rule bg-panel px-3 py-1.5 text-xs text-muted transition-colors hover:border-amber hover:text-ink sm:inline-flex"
            >
              <span>{t.viewLiveSite}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <span className="hidden text-xs text-muted md:inline">
              {ownerEmail}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-rule bg-panel px-3 py-1.5 text-xs text-muted transition-colors hover:border-amber hover:text-ink"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.signOut}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] px-5 py-8 sm:px-8 sm:py-10">
        {/* Primary navigation tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-5">
          <nav aria-label={t.navAriaLabel} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab("projects");
                setEditingMode("none");
              }}
              className={`inline-flex cursor-pointer items-center gap-2 border px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                activeTab === "projects"
                  ? "border-amber bg-amber text-page"
                  : "border-rule bg-panel text-muted hover:text-ink"
              }`}
            >
              <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{formatMessage(t.projectsTab, { count: counts.all })}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("contact");
                setEditingMode("none");
              }}
              className={`inline-flex cursor-pointer items-center gap-2 border px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                activeTab === "contact"
                  ? "border-amber bg-amber text-page"
                  : "border-rule bg-panel text-muted hover:text-ink"
              }`}
            >
              <Settings className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.contactSettingsTab}</span>
            </button>
          </nav>

          {activeTab === "projects" && editingMode === "none" && (
            <button
              type="button"
              onClick={() => {
                setNotice(null);
                setErrorBanner(null);
                setEditingMode("new");
              }}
              className="inline-flex cursor-pointer items-center gap-2 border border-amber bg-amber px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-page transition-colors hover:bg-amber-hover"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t.addProject}</span>
            </button>
          )}
        </div>

        {/* Status notifications */}
        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 flex items-center justify-between gap-3 border border-amber/40 bg-deep-amber/30 px-4 py-3 text-sm text-ink"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-amber"
                aria-hidden="true"
              />
              <span>{notice}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label={t.dismissNotification}
              className="cursor-pointer text-muted hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {errorBanner && (
          <div
            role="alert"
            className="mt-6 border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200"
          >
            {errorBanner}
          </div>
        )}

        {/* Active view */}
        <div className="mt-7">
          {activeTab === "contact" ? (
            <ContactSettingsForm
              settings={settings}
              locale={locale}
              messages={messages}
              onUpdated={(updated, msg) => {
                setSettings(updated);
                showNotice(msg);
              }}
            />
          ) : editingMode !== "none" ? (
            <ProjectEditor
              project={editingProject}
              locale={locale}
              messages={messages}
              onSaved={handleProjectSaved}
              onCancel={() => setEditingMode("none")}
            />
          ) : (
            <div className="space-y-5">
              {/* Filter pills */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="tablist"
                  aria-label={t.filterAriaLabel}
                  className="flex flex-wrap items-center gap-2"
                >
                  {(
                    [
                      {
                        key: "all",
                        label: formatMessage(t.filterAll, {
                          count: counts.all,
                        }),
                      },
                      {
                        key: "published",
                        label: formatMessage(t.filterPublished, {
                          count: counts.published,
                        }),
                      },
                      {
                        key: "draft",
                        label: formatMessage(t.filterDraft, {
                          count: counts.draft,
                        }),
                      },
                      {
                        key: "archived",
                        label: formatMessage(t.filterArchived, {
                          count: counts.archived,
                        }),
                      },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      role="tab"
                      aria-selected={statusFilter === item.key}
                      onClick={() => setStatusFilter(item.key)}
                      className={`cursor-pointer border px-3 py-1.5 text-xs font-medium transition-colors ${
                        statusFilter === item.key
                          ? "border-amber bg-panel-elevated text-amber"
                          : "border-rule bg-panel text-muted hover:text-ink"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {statusFilter === "all" && projects.length > 1 && (
                  <p className="text-xs text-muted">{t.reorderHint}</p>
                )}
              </div>

              {/* Projects list */}
              {filteredProjects.length === 0 ? (
                <div className="border border-rule bg-panel p-10 text-center">
                  <p className="text-sm text-muted">{t.noMatchingProjects}</p>
                </div>
              ) : (
                <div className="divide-y divide-rule border border-rule bg-panel">
                  {filteredProjects.map((project) => {
                    const globalIdx = projects.findIndex(
                      (p) => p.id === project.id
                    );
                    const localized = getLocalizedProjectView(project, locale);
                    return (
                      <div
                        key={project.id}
                        className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                      >
                        <div className="flex items-start gap-4">
                          {/* Thumbnail */}
                          <div className="relative h-16 w-24 shrink-0 overflow-hidden border border-rule bg-page">
                            {project.previewImage ? (
                              <Image
                                src={project.previewImage}
                                alt={localized.alt || localized.title}
                                fill
                                sizes="96px"
                                className={
                                  project.mediaKind === "website-screenshot"
                                    ? "object-contain p-1"
                                    : "object-cover"
                                }
                                unoptimized={project.previewImage.startsWith(
                                  "/api/uploads/"
                                )}
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-[10px] text-muted">
                                {t.noImage}
                              </div>
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs text-muted">
                                #{project.order}
                              </span>
                              <h3 className="text-base font-semibold text-ink">
                                {localized.title}
                              </h3>
                              <span
                                className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                                  project.status === "published"
                                    ? "border-amber/50 bg-deep-amber/40 text-amber"
                                    : project.status === "draft"
                                      ? "border-rule bg-page text-muted"
                                      : "border-rule/60 bg-page/60 text-muted/70"
                                }`}
                              >
                                {statusLabel(project.status)}
                              </span>
                            </div>

                            <p className="mt-1 line-clamp-1 text-xs text-muted">
                              {localized.category || t.uncategorized}
                              {localized.summary
                                ? ` · ${localized.summary}`
                                : ""}
                            </p>

                            <p className="mt-1 font-mono text-[11px] text-muted/80">
                              {project.externalUrl
                                ? project.externalUrl
                                : t.noExternalUrl}
                            </p>
                          </div>
                        </div>

                        {/* Row actions */}
                        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                          {statusFilter === "all" && (
                            <div className="mr-1 flex items-center gap-1">
                              <button
                                type="button"
                                disabled={reordering || globalIdx === 0}
                                onClick={() => void handleMove(project.id, -1)}
                                aria-label={formatMessage(t.moveUpAria, {
                                  title: localized.title,
                                })}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-rule bg-page text-muted transition-colors hover:border-amber hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
                              >
                                <ArrowUp
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </button>
                              <button
                                type="button"
                                disabled={
                                  reordering ||
                                  globalIdx === projects.length - 1
                                }
                                onClick={() => void handleMove(project.id, 1)}
                                aria-label={formatMessage(t.moveDownAria, {
                                  title: localized.title,
                                })}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-rule bg-page text-muted transition-colors hover:border-amber hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
                              >
                                <ArrowDown
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </button>
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setNotice(null);
                              setErrorBanner(null);
                              setEditingMode(project.id);
                            }}
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-rule bg-page px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-amber hover:text-amber"
                          >
                            <Pencil
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>{t.edit}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setPreviewDraft(project)}
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-rule bg-page px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-amber hover:text-ink"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.preview}</span>
                          </button>

                          {project.externalUrl && (
                            <a
                              href={project.externalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 border border-rule bg-page px-3 py-1.5 text-xs font-medium text-amber transition-colors hover:border-amber hover:text-amber-hover"
                            >
                              <ExternalLink
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>
                                {project.externalLinkKind === "demo"
                                  ? t.demo
                                  : t.live}
                              </span>
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => void handleArchiveOrRestore(project)}
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-rule bg-page px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-amber hover:text-ink"
                          >
                            {project.status === "archived" ? (
                              <>
                                <RotateCcw
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>{t.restore}</span>
                              </>
                            ) : (
                              <>
                                <Archive
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>{t.archive}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Draft / Archived preview modal */}
      {previewDraft && localizedPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewDraft(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="draft-preview-title"
            className="w-full max-w-2xl border border-rule bg-panel p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-rule pb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-amber">
                  {previewDraft.status === "published"
                    ? t.previewModalPublished
                    : formatMessage(t.previewModalUnpublished, {
                        status: statusLabel(previewDraft.status),
                      })}
                </p>
                <h3
                  id="draft-preview-title"
                  className="mt-1 font-display text-2xl font-bold uppercase text-ink"
                >
                  {localizedPreview.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDraft(null)}
                aria-label={t.closePreview}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-rule bg-page text-muted hover:border-amber hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {previewDraft.previewImage &&
              (previewDraft.mediaKind === "website-screenshot" ? (
                <div className="mt-4 w-full border border-rule bg-page">
                  <Image
                    src={previewDraft.previewImage}
                    alt={localizedPreview.alt || localizedPreview.title}
                    width={previewDraft.previewWidth ?? 1888}
                    height={previewDraft.previewHeight ?? 890}
                    sizes="640px"
                    className="block h-auto w-full"
                    unoptimized={previewDraft.previewImage.startsWith(
                      "/api/uploads/"
                    )}
                  />
                </div>
              ) : (
                <div className="relative mt-4 aspect-[16/10] w-full overflow-hidden border border-rule bg-page">
                  <Image
                    src={previewDraft.previewImage}
                    alt={localizedPreview.alt || localizedPreview.title}
                    fill
                    sizes="640px"
                    className="object-cover"
                    unoptimized={previewDraft.previewImage.startsWith(
                      "/api/uploads/"
                    )}
                  />
                </div>
              ))}

            <p className="mt-4 text-sm text-muted">
              {localizedPreview.summary || t.noSummaryYet}
            </p>
            {previewDraft.externalUrl && (
              <p className="mt-2 font-mono text-xs text-amber">
                {formatMessage(t.externalLinkPrefix, {
                  url: previewDraft.externalUrl,
                })}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
