import { getDb } from "./client";
import { resolveLocalImageDimensions } from "../image-dimensions";
import type {
  ContactSettingsInput,
  ExternalLinkKind,
  MediaKind,
  Project,
  ProjectInput,
  ProjectStatus,
  SiteSettings,
  SkillsData,
} from "../types";
import {
  isValidEmail,
  isValidImageSrc,
  isValidSlug,
  sanitizeStringList,
  slugifyTitle,
  VALID_EXTERNAL_LINK_KINDS,
  VALID_MEDIA_KINDS,
  VALID_STATUSES,
  validateExternalUrl,
} from "../validation";

interface SiteSettingsRow {
  id: string;
  name: string;
  role: string;
  headline: string;
  bio: string;
  education_note: string | null;
  locale: string;
  portrait_image: string;
  portrait_alt: string;
  email: string | null;
  whatsapp_phone: string | null;
  wechat_contact_number: string | null;
  wechat_id: string | null;
  wechat_qr_image: string | null;
  skills_json: string;
  updated_at: string;
}

interface ProjectRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  highlights_json: string;
  technologies_json: string;
  media_kind: string;
  preview_image: string | null;
  preview_width: number | null;
  preview_height: number | null;
  alt: string;
  external_url: string | null;
  external_link_kind: string | null;
  sort_order: number;
  status: string;
  seed_key: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

function parseJsonArray(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

function mapSiteSettings(row: SiteSettingsRow): SiteSettings {
  let skills: SkillsData = { frontEnd: [], backEnd: [], data: [] };
  try {
    skills = JSON.parse(row.skills_json) as SkillsData;
  } catch {
    // keep empty fallback
  }

  return {
    id: row.id,
    name: row.name,
    role: row.role,
    headline: row.headline,
    bio: row.bio,
    educationNote: row.education_note,
    locale: row.locale,
    portraitImage: row.portrait_image,
    portraitAlt: row.portrait_alt,
    contact: {
      email: row.email,
      whatsAppPhone: row.whatsapp_phone,
      weChatContactNumber: row.wechat_contact_number,
      weChatId: row.wechat_id,
      weChatQrImage: row.wechat_qr_image,
    },
    skills,
    updatedAt: row.updated_at,
  };
}

function mapProject(row: ProjectRow): Project {
  const mediaKind: MediaKind =
    row.media_kind === "project-artwork"
      ? "project-artwork"
      : "website-screenshot";
  const status: ProjectStatus =
    row.status === "published" || row.status === "archived"
      ? row.status
      : "draft";
  const externalLinkKind: ExternalLinkKind | null =
    row.external_link_kind === "live-site" || row.external_link_kind === "demo"
      ? row.external_link_kind
      : null;

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    summary: row.summary,
    description: row.description,
    highlights: parseJsonArray(row.highlights_json),
    technologies: parseJsonArray(row.technologies_json),
    mediaKind,
    previewImage: row.preview_image,
    previewWidth:
      row.preview_width != null ? Number(row.preview_width) : null,
    previewHeight:
      row.preview_height != null ? Number(row.preview_height) : null,
    alt: row.alt,
    externalUrl: row.external_url,
    externalLinkKind,
    order: Number(row.sort_order),
    status,
    seedKey: row.seed_key,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class ValidationError extends Error {
  constructor(
    message: string,
    public readonly field?: string
  ) {
    super(message);
    this.name = "ValidationError";
  }
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const db = await getDb();
  const row = await db.queryOne<SiteSettingsRow>(
    `SELECT * FROM site_settings WHERE id = $1`,
    ["default"]
  );
  if (!row) {
    throw new Error("Site settings not initialized");
  }
  return mapSiteSettings(row);
}

export async function updateContactSettings(
  input: ContactSettingsInput
): Promise<SiteSettings> {
  const db = await getDb();

  const email = input.email?.trim() || null;
  if (email && !isValidEmail(email)) {
    throw new ValidationError("Please enter a valid email address.", "email");
  }

  const whatsAppPhone = input.whatsAppPhone?.trim() || null;
  if (whatsAppPhone) {
    const digits = whatsAppPhone.replace(/[^\d]/g, "");
    if (digits.length < 7 || digits.length > 15) {
      throw new ValidationError(
        "WhatsApp phone must include country code and 7 to 15 digits.",
        "whatsAppPhone"
      );
    }
  }

  const weChatContactNumber = input.weChatContactNumber?.trim() || null;
  const weChatId = input.weChatId?.trim() || null;
  const weChatQrImage = input.weChatQrImage?.trim() || null;
  if (weChatQrImage && !isValidImageSrc(weChatQrImage)) {
    throw new ValidationError(
      "WeChat QR image must be an uploaded asset or valid https URL.",
      "weChatQrImage"
    );
  }

  const now = new Date().toISOString();
  await db.execute(
    `UPDATE site_settings
     SET email = $1,
         whatsapp_phone = $2,
         wechat_contact_number = $3,
         wechat_id = $4,
         wechat_qr_image = $5,
         updated_at = $6
     WHERE id = $7`,
    [
      email,
      whatsAppPhone,
      weChatContactNumber,
      weChatId,
      weChatQrImage,
      now,
      "default",
    ]
  );

  return fetchSiteSettings();
}

async function hydrateProjectDimensions(project: Project): Promise<Project> {
  if (
    project.previewImage &&
    (!project.previewWidth || !project.previewHeight)
  ) {
    const dims = await resolveLocalImageDimensions(project.previewImage);
    if (dims) {
      return {
        ...project,
        previewWidth: dims.width,
        previewHeight: dims.height,
      };
    }
  }
  return project;
}

export async function fetchPublishedProjects(): Promise<Project[]> {
  const db = await getDb();
  const rows = await db.query<ProjectRow>(
    `SELECT * FROM projects
     WHERE status = 'published'
     ORDER BY sort_order ASC, created_at ASC`
  );
  return Promise.all(rows.map((row) => hydrateProjectDimensions(mapProject(row))));
}

export async function fetchPublishedProjectBySlug(slug: string): Promise<{
  project: Project | null;
  redirectToSlug: string | null;
}> {
  const db = await getDb();
  const row = await db.queryOne<ProjectRow>(
    `SELECT * FROM projects WHERE slug = $1 AND status = 'published'`,
    [slug]
  );
  if (row) {
    return { project: mapProject(row), redirectToSlug: null };
  }

  const redirect = await db.queryOne<{ slug: string; status: string }>(
    `SELECT p.slug, p.status
     FROM slug_redirects r
     JOIN projects p ON p.id = r.project_id
     WHERE r.old_slug = $1`,
    [slug]
  );
  if (redirect && redirect.status === "published") {
    return { project: null, redirectToSlug: redirect.slug };
  }

  return { project: null, redirectToSlug: null };
}

export async function fetchAllProjectsForAdmin(
  statusFilter?: string
): Promise<Project[]> {
  const db = await getDb();
  if (
    statusFilter &&
    VALID_STATUSES.includes(statusFilter as ProjectStatus)
  ) {
    const rows = await db.query<ProjectRow>(
      `SELECT * FROM projects WHERE status = $1 ORDER BY sort_order ASC, updated_at DESC`,
      [statusFilter]
    );
    return Promise.all(
      rows.map((row) => hydrateProjectDimensions(mapProject(row)))
    );
  }
  const rows = await db.query<ProjectRow>(
    `SELECT * FROM projects ORDER BY sort_order ASC, updated_at DESC`
  );
  return Promise.all(rows.map((row) => hydrateProjectDimensions(mapProject(row))));
}

export async function fetchProjectByIdForAdmin(
  id: string
): Promise<Project | null> {
  const db = await getDb();
  const row = await db.queryOne<ProjectRow>(
    `SELECT * FROM projects WHERE id = $1`,
    [id]
  );
  return row ? hydrateProjectDimensions(mapProject(row)) : null;
}

async function ensureUniqueSlug(
  baseSlug: string,
  excludeProjectId?: string
): Promise<string> {
  const db = await getDb();
  let candidate = baseSlug;
  let suffix = 2;

  while (true) {
    const existing = await db.queryOne<{ id: string }>(
      `SELECT id FROM projects WHERE slug = $1`,
      [candidate]
    );
    if (!existing || existing.id === excludeProjectId) {
      return candidate;
    }
    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
}

function validateProjectPayload(
  input: ProjectInput,
  existing?: Project
): {
  title: string;
  category: string;
  summary: string;
  description: string;
  highlights: string[];
  technologies: string[];
  mediaKind: MediaKind;
  previewImage: string | null;
  previewWidth: number | null;
  previewHeight: number | null;
  alt: string;
  externalUrl: string | null;
  externalLinkKind: ExternalLinkKind | null;
  status: ProjectStatus;
  order: number;
} {
  const title = (input.title ?? existing?.title ?? "").trim();
  if (!title) {
    throw new ValidationError("Project title is required.", "title");
  }
  if (title.length > 120) {
    throw new ValidationError(
      "Project title must be 120 characters or fewer.",
      "title"
    );
  }

  const status: ProjectStatus =
    input.status ?? existing?.status ?? "draft";
  if (!VALID_STATUSES.includes(status)) {
    throw new ValidationError("Invalid project status.", "status");
  }

  const mediaKind: MediaKind =
    input.mediaKind ?? existing?.mediaKind ?? "website-screenshot";
  if (!VALID_MEDIA_KINDS.includes(mediaKind)) {
    throw new ValidationError("Invalid media type.", "mediaKind");
  }

  const previewImage =
    input.previewImage !== undefined
      ? input.previewImage?.trim() || null
      : existing?.previewImage ?? null;
  if (previewImage && !isValidImageSrc(previewImage)) {
    throw new ValidationError(
      "Preview image must be an uploaded asset or valid https URL.",
      "previewImage"
    );
  }

  const imageChanged =
    input.previewImage !== undefined &&
    previewImage !== (existing?.previewImage ?? null);

  let previewWidth: number | null =
    input.previewWidth !== undefined
      ? typeof input.previewWidth === "number" && input.previewWidth > 0
        ? Math.round(input.previewWidth)
        : null
      : imageChanged
        ? null
        : existing?.previewWidth ?? null;

  let previewHeight: number | null =
    input.previewHeight !== undefined
      ? typeof input.previewHeight === "number" && input.previewHeight > 0
        ? Math.round(input.previewHeight)
        : null
      : imageChanged
        ? null
        : existing?.previewHeight ?? null;

  if (!previewImage) {
    previewWidth = null;
    previewHeight = null;
  }

  const alt = (input.alt ?? existing?.alt ?? "").trim();

  const rawUrl =
    input.externalUrl !== undefined
      ? input.externalUrl
      : existing?.externalUrl ?? null;
  const urlCheck = validateExternalUrl(rawUrl);
  if (!urlCheck.valid) {
    throw new ValidationError(
      urlCheck.error || "Invalid URL.",
      "externalUrl"
    );
  }

  let externalLinkKind: ExternalLinkKind | null =
    input.externalLinkKind !== undefined
      ? input.externalLinkKind
      : existing?.externalLinkKind ?? null;
  if (urlCheck.value) {
    if (!externalLinkKind || !VALID_EXTERNAL_LINK_KINDS.includes(externalLinkKind)) {
      externalLinkKind = "live-site";
    }
  } else {
    externalLinkKind = null;
  }

  // Enforce publication readiness rules
  if (status === "published") {
    if (!previewImage) {
      throw new ValidationError(
        "Upload a preview image before publishing this project.",
        "previewImage"
      );
    }
    if (!alt || alt.length < 5) {
      throw new ValidationError(
        "Add descriptive alt text for the preview image before publishing.",
        "alt"
      );
    }
  }

  const category = (input.category ?? existing?.category ?? "").trim().slice(0, 60);
  const summary = (input.summary ?? existing?.summary ?? "").trim().slice(0, 260);
  const description = (input.description ?? existing?.description ?? "")
    .trim()
    .slice(0, 4000);
  const highlights =
    input.highlights !== undefined
      ? sanitizeStringList(input.highlights)
      : existing?.highlights ?? [];
  const technologies =
    input.technologies !== undefined
      ? sanitizeStringList(input.technologies)
      : existing?.technologies ?? [];

  const order =
    typeof input.order === "number" && Number.isFinite(input.order)
      ? Math.max(0, Math.round(input.order))
      : existing?.order ?? 0;

  return {
    title,
    category,
    summary,
    description,
    highlights,
    technologies,
    mediaKind,
    previewImage,
    previewWidth,
    previewHeight,
    alt,
    externalUrl: urlCheck.value,
    externalLinkKind,
    status,
    order,
  };
}

export async function createProject(input: ProjectInput): Promise<Project> {
  const db = await getDb();
  const data = validateProjectPayload(input);

  const requestedSlug = input.slug?.trim();
  const baseSlug = requestedSlug
    ? slugifyTitle(requestedSlug)
    : slugifyTitle(data.title);
  if (!isValidSlug(baseSlug)) {
    throw new ValidationError("Slug must use lowercase letters, numbers, and hyphens.", "slug");
  }
  const slug = await ensureUniqueSlug(baseSlug);

  let order = data.order;
  if (input.order === undefined) {
    const maxRow = await db.queryOne<{ max_order: number | null }>(
      `SELECT MAX(sort_order) AS max_order FROM projects`
    );
    order = (Number(maxRow?.max_order ?? 0) || 0) + 1;
  }

  let previewWidth = data.previewWidth;
  let previewHeight = data.previewHeight;
  if (data.previewImage && (!previewWidth || !previewHeight)) {
    const dims = await resolveLocalImageDimensions(data.previewImage);
    if (dims) {
      previewWidth = dims.width;
      previewHeight = dims.height;
    }
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const publishedAt = data.status === "published" ? now : null;

  await db.execute(
    `INSERT INTO projects (
      id, slug, title, category, summary, description,
      highlights_json, technologies_json, media_kind,
      preview_image, preview_width, preview_height, alt, external_url, external_link_kind,
      sort_order, status, seed_key, published_at, created_at, updated_at
    ) VALUES (
      $1, $2, $3, $4, $5, $6,
      $7, $8, $9,
      $10, $11, $12, $13, $14, $15,
      $16, $17, $18, $19, $20, $21
    )`,
    [
      id,
      slug,
      data.title,
      data.category,
      data.summary,
      data.description,
      JSON.stringify(data.highlights),
      JSON.stringify(data.technologies),
      data.mediaKind,
      data.previewImage,
      previewWidth,
      previewHeight,
      data.alt,
      data.externalUrl,
      data.externalLinkKind,
      order,
      data.status,
      null,
      publishedAt,
      now,
      now,
    ]
  );

  const created = await fetchProjectByIdForAdmin(id);
  if (!created) throw new Error("Failed to load created project");
  return created;
}

export async function updateProject(
  id: string,
  input: ProjectInput
): Promise<{ project: Project; previousSlug: string | null }> {
  const db = await getDb();
  const existing = await fetchProjectByIdForAdmin(id);
  if (!existing) {
    throw new ValidationError("Project not found.");
  }

  const data = validateProjectPayload(input, existing);
  const now = new Date().toISOString();

  // Keep published slugs stable unless the owner explicitly supplied a different slug
  let nextSlug = existing.slug;
  let previousSlug: string | null = null;
  if (input.slug !== undefined && input.slug.trim() !== "") {
    const cleaned = slugifyTitle(input.slug.trim());
    if (!isValidSlug(cleaned)) {
      throw new ValidationError(
        "Slug must use lowercase letters, numbers, and hyphens.",
        "slug"
      );
    }
    if (cleaned !== existing.slug) {
      nextSlug = await ensureUniqueSlug(cleaned, id);
      previousSlug = existing.slug;
    }
  }

  const publishedAt =
    data.status === "published"
      ? existing.publishedAt ?? now
      : existing.publishedAt;

  let previewWidth = data.previewWidth;
  let previewHeight = data.previewHeight;
  if (data.previewImage && (!previewWidth || !previewHeight)) {
    const dims = await resolveLocalImageDimensions(data.previewImage);
    if (dims) {
      previewWidth = dims.width;
      previewHeight = dims.height;
    }
  }

  await db.execute(
    `UPDATE projects
     SET slug = $1,
         title = $2,
         category = $3,
         summary = $4,
         description = $5,
         highlights_json = $6,
         technologies_json = $7,
         media_kind = $8,
         preview_image = $9,
         preview_width = $10,
         preview_height = $11,
         alt = $12,
         external_url = $13,
         external_link_kind = $14,
         sort_order = $15,
         status = $16,
         published_at = $17,
         updated_at = $18
     WHERE id = $19`,
    [
      nextSlug,
      data.title,
      data.category,
      data.summary,
      data.description,
      JSON.stringify(data.highlights),
      JSON.stringify(data.technologies),
      data.mediaKind,
      data.previewImage,
      previewWidth,
      previewHeight,
      data.alt,
      data.externalUrl,
      data.externalLinkKind,
      data.order,
      data.status,
      publishedAt,
      now,
      id,
    ]
  );

  // Record a deliberate redirect if a previously published project's slug changed
  if (previousSlug && (existing.status === "published" || existing.publishedAt)) {
    await db.execute(
      `DELETE FROM slug_redirects WHERE old_slug = $1`,
      [previousSlug]
    );
    await db.execute(
      `INSERT INTO slug_redirects (old_slug, project_id, created_at)
       VALUES ($1, $2, $3)`,
      [previousSlug, id, now]
    );
    // Clean up if the new slug used to be a redirect
    await db.execute(
      `DELETE FROM slug_redirects WHERE old_slug = $1`,
      [nextSlug]
    );
  }

  const updated = await fetchProjectByIdForAdmin(id);
  if (!updated) throw new Error("Failed to load updated project");
  return { project: updated, previousSlug };
}

export async function reorderProjects(orderedIds: string[]): Promise<Project[]> {
  const db = await getDb();
  const now = new Date().toISOString();

  for (let i = 0; i < orderedIds.length; i += 1) {
    await db.execute(
      `UPDATE projects SET sort_order = $1, updated_at = $2 WHERE id = $3`,
      [i + 1, now, orderedIds[i]]
    );
  }

  return fetchAllProjectsForAdmin();
}
