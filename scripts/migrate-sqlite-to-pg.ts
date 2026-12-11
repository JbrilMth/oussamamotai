import fs from "node:fs";
import path from "node:path";
import { loadProjectEnv } from "./load-env";
import { getDatabaseConfig, getRawDb, runMigrations } from "../lib/db/client";

loadProjectEnv();

interface SqliteDb {
  prepare(sql: string): { all(): Record<string, unknown>[] };
  close(): void;
}

async function main() {
  const config = getDatabaseConfig();
  if (config.dialect !== "postgres") {
    throw new Error(
      "DATABASE_URL must point to PostgreSQL to copy local SQLite records."
    );
  }

  const sqlitePath =
    process.env.SQLITE_DB_PATH?.trim() ||
    path.join(process.cwd(), "data", "portfolio.db");
  if (!fs.existsSync(sqlitePath)) {
    throw new Error(`Local SQLite database not found at ${sqlitePath}`);
  }

  const builtinLoader = (
    process as unknown as {
      getBuiltinModule?: (id: string) => {
        DatabaseSync: new (filename: string) => SqliteDb;
      };
    }
  ).getBuiltinModule;
  const sqliteMod = builtinLoader?.("node:sqlite");
  if (!sqliteMod) {
    throw new Error("Node built-in node:sqlite is unavailable.");
  }

  const sqlite = new sqliteMod.DatabaseSync(sqlitePath);
  const pg = getRawDb();

  try {
    await runMigrations(pg);

    const settingsRows = sqlite.prepare("SELECT * FROM site_settings").all();
    let settingsCopied = 0;
    for (const row of settingsRows) {
      const existing = await pg.queryOne<{ id: string }>(
        `SELECT id FROM site_settings WHERE id = $1`,
        [row.id]
      );
      if (existing) continue;

      await pg.execute(
        `INSERT INTO site_settings (
          id, name, role, headline, bio, education_note, locale,
          portrait_image, portrait_alt,
          email, whatsapp_phone, wechat_contact_number, wechat_id, wechat_qr_image,
          skills_json, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
        ON CONFLICT (id) DO NOTHING`,
        [
          row.id,
          row.name,
          row.role,
          row.headline,
          row.bio,
          row.education_note,
          row.locale,
          row.portrait_image,
          row.portrait_alt,
          row.email,
          row.whatsapp_phone,
          row.wechat_contact_number,
          row.wechat_id,
          row.wechat_qr_image,
          row.skills_json,
          row.updated_at,
        ]
      );
      settingsCopied += 1;
    }

    const projectRows = sqlite
      .prepare("SELECT * FROM projects ORDER BY sort_order ASC")
      .all();
    let projectsCopied = 0;
    let projectsSkipped = 0;

    for (const row of projectRows) {
      const existing = await pg.queryOne<{ id: string }>(
        `SELECT id FROM projects WHERE id = $1 OR slug = $2`,
        [row.id, row.slug]
      );
      if (existing) {
        projectsSkipped += 1;
        continue;
      }

      await pg.execute(
        `INSERT INTO projects (
          id, slug, title, category, summary, description,
          highlights_json, technologies_json, media_kind,
          preview_image, preview_width, preview_height, alt,
          external_url, external_link_kind,
          sort_order, status, seed_key, published_at, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6,
          $7, $8, $9,
          $10, $11, $12, $13,
          $14, $15,
          $16, $17, $18, $19, $20, $21
        ) ON CONFLICT DO NOTHING`,
        [
          row.id,
          row.slug,
          row.title,
          row.category,
          row.summary,
          row.description,
          row.highlights_json,
          row.technologies_json,
          row.media_kind,
          row.preview_image,
          row.preview_width,
          row.preview_height,
          row.alt,
          row.external_url,
          row.external_link_kind,
          row.sort_order,
          row.status,
          row.seed_key,
          row.published_at,
          row.created_at,
          row.updated_at,
        ]
      );
      projectsCopied += 1;
    }

    const redirectRows = sqlite.prepare("SELECT * FROM slug_redirects").all();
    let redirectsCopied = 0;
    for (const row of redirectRows) {
      await pg.execute(
        `INSERT INTO slug_redirects (old_slug, project_id, created_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (old_slug) DO NOTHING`,
        [row.old_slug, row.project_id, row.created_at]
      );
      redirectsCopied += 1;
    }

    console.log(
      `Additive SQLite -> Neon PostgreSQL copy complete: settingsCopied=${settingsCopied}, projectsCopied=${projectsCopied}, projectsSkipped=${projectsSkipped}, redirectsCopied=${redirectsCopied}`
    );
  } finally {
    sqlite.close();
    await pg.close();
  }
}

main().catch((err) => {
  console.error("Copy failed:", err);
  process.exit(1);
});
