import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";

export interface DbAdapter {
  readonly dialect: "postgres" | "sqlite";
  query<T = Record<string, unknown>>(
    sql: string,
    params?: unknown[]
  ): Promise<T[]>;
  queryOne<T = Record<string, unknown>>(
    sql: string,
    params?: unknown[]
  ): Promise<T | null>;
  execute(sql: string, params?: unknown[]): Promise<void>;
  close(): Promise<void>;
}

const SCHEMA_SQL = [
  `CREATE TABLE IF NOT EXISTS site_settings (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    headline TEXT NOT NULL,
    bio TEXT NOT NULL,
    education_note TEXT,
    locale TEXT NOT NULL DEFAULT 'en',
    portrait_image TEXT NOT NULL,
    portrait_alt TEXT NOT NULL,
    email TEXT,
    whatsapp_phone TEXT,
    wechat_contact_number TEXT,
    wechat_id TEXT,
    wechat_qr_image TEXT,
    skills_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT '',
    summary TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    highlights_json TEXT NOT NULL DEFAULT '[]',
    technologies_json TEXT NOT NULL DEFAULT '[]',
    media_kind TEXT NOT NULL DEFAULT 'website-screenshot',
    preview_image TEXT,
    preview_width INTEGER,
    preview_height INTEGER,
    alt TEXT NOT NULL DEFAULT '',
    external_url TEXT,
    external_link_kind TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'draft',
    seed_key TEXT UNIQUE,
    published_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_projects_status_order ON projects (status, sort_order)`,
  `CREATE TABLE IF NOT EXISTS slug_redirects (
    old_slug TEXT PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL
  )`,
];

function createPostgresAdapter(connectionString: string): DbAdapter {
  const hasExplicitSslMode = /[?&]sslmode=/i.test(connectionString);
  const pool = new Pool({
    connectionString,
    ssl:
      !hasExplicitSslMode && connectionString.includes("neon.tech")
        ? { rejectUnauthorized: true }
        : undefined,
  });

  return {
    dialect: "postgres",
    async query<T>(sql: string, params: unknown[] = []): Promise<T[]> {
      const result = await pool.query(sql, params);
      return result.rows as T[];
    },
    async queryOne<T>(sql: string, params: unknown[] = []): Promise<T | null> {
      const result = await pool.query(sql, params);
      return (result.rows[0] as T | undefined) ?? null;
    },
    async execute(sql: string, params: unknown[] = []): Promise<void> {
      await pool.query(sql, params);
    },
    async close(): Promise<void> {
      await pool.end();
    },
  };
}

function translatePgSqlToSqlite(
  sql: string,
  params: unknown[]
): { sql: string; params: unknown[] } {
  const bound: unknown[] = [];
  const translated = sql.replace(/\$(\d+)/g, (_, indexStr: string) => {
    const idx = Number(indexStr) - 1;
    const val = params[idx];
    bound.push(val === undefined ? null : val);
    return "?";
  });
  return { sql: translated, params: bound };
}

interface SqliteStatement {
  all(...params: unknown[]): Record<string, unknown>[];
  get(...params: unknown[]): Record<string, unknown> | undefined;
  run(...params: unknown[]): unknown;
}

interface SqliteDatabase {
  exec(sql: string): void;
  prepare(sql: string): SqliteStatement;
  close(): void;
}

function createSqliteAdapter(dbPath: string): DbAdapter {
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const builtinLoader = (
    process as unknown as {
      getBuiltinModule?: (id: string) => {
        DatabaseSync: new (filename: string) => SqliteDatabase;
      };
    }
  ).getBuiltinModule;
  const sqliteMod = builtinLoader?.("node:sqlite");
  if (!sqliteMod) {
    throw new Error(
      "Node built-in node:sqlite is unavailable. Use Node 22.5+ or configure DATABASE_URL for PostgreSQL."
    );
  }
  const db = new sqliteMod.DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  return {
    dialect: "sqlite",
    async query<T>(sql: string, params: unknown[] = []): Promise<T[]> {
      const { sql: s, params: p } = translatePgSqlToSqlite(sql, params);
      const stmt = db.prepare(s);
      const rows = stmt.all(...p);
      return rows.map((row) => ({ ...row })) as T[];
    },
    async queryOne<T>(sql: string, params: unknown[] = []): Promise<T | null> {
      const { sql: s, params: p } = translatePgSqlToSqlite(sql, params);
      const stmt = db.prepare(s);
      const row = stmt.get(...p);
      return row ? ({ ...row } as T) : null;
    },
    async execute(sql: string, params: unknown[] = []): Promise<void> {
      if (params.length === 0) {
        db.exec(sql);
        return;
      }
      const { sql: s, params: p } = translatePgSqlToSqlite(sql, params);
      const stmt = db.prepare(s);
      stmt.run(...p);
    },
    async close(): Promise<void> {
      db.close();
    },
  };
}

let cachedAdapter: DbAdapter | null = null;
let initPromise: Promise<void> | null = null;

export function getDatabaseConfig(): {
  dialect: "postgres" | "sqlite";
  target: string;
} {
  const url = process.env.DATABASE_URL?.trim();
  if (url && (url.startsWith("postgres://") || url.startsWith("postgresql://"))) {
    return { dialect: "postgres", target: url };
  }
  const sqliteFile =
    process.env.SQLITE_DB_PATH?.trim() ||
    path.join(process.cwd(), "data", "portfolio.db");
  return { dialect: "sqlite", target: sqliteFile };
}

export function getRawDb(): DbAdapter {
  if (!cachedAdapter) {
    const config = getDatabaseConfig();
    cachedAdapter =
      config.dialect === "postgres"
        ? createPostgresAdapter(config.target)
        : createSqliteAdapter(config.target);
  }
  return cachedAdapter;
}

export async function runMigrations(db: DbAdapter = getRawDb()): Promise<void> {
  for (const statement of SCHEMA_SQL) {
    await db.execute(statement);
  }

  // Safe additive column migrations for existing databases
  const projectAdditiveCols: Array<[string, string]> = [
    ["preview_width", "INTEGER"],
    ["preview_height", "INTEGER"],
    ["title_zh", "TEXT"],
    ["summary_zh", "TEXT NOT NULL DEFAULT ''"],
    ["description_zh", "TEXT NOT NULL DEFAULT ''"],
    ["highlights_zh_json", "TEXT NOT NULL DEFAULT '[]'"],
    ["alt_zh", "TEXT NOT NULL DEFAULT ''"],
  ];
  const settingsAdditiveCols: Array<[string, string]> = [
    ["role_zh", "TEXT"],
    ["headline_zh", "TEXT"],
    ["bio_zh", "TEXT"],
    ["education_note_zh", "TEXT"],
    ["portrait_alt_zh", "TEXT"],
  ];

  if (db.dialect === "postgres") {
    for (const [col, def] of projectAdditiveCols) {
      await db.execute(
        `ALTER TABLE projects ADD COLUMN IF NOT EXISTS ${col} ${def}`
      );
    }
    for (const [col, def] of settingsAdditiveCols) {
      await db.execute(
        `ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS ${col} ${def}`
      );
    }
  } else {
    const projCols = new Set(
      (await db.query<{ name: string }>(`PRAGMA table_info(projects)`)).map(
        (c) => c.name
      )
    );
    for (const [col, def] of projectAdditiveCols) {
      if (!projCols.has(col)) {
        await db.execute(`ALTER TABLE projects ADD COLUMN ${col} ${def}`);
      }
    }
    const setCols = new Set(
      (await db.query<{ name: string }>(`PRAGMA table_info(site_settings)`)).map(
        (c) => c.name
      )
    );
    for (const [col, def] of settingsAdditiveCols) {
      if (!setCols.has(col)) {
        await db.execute(`ALTER TABLE site_settings ADD COLUMN ${col} ${def}`);
      }
    }
  }
}

interface SeedFile {
  name: string;
  role: string;
  headline: string;
  bio: string;
  locale: string;
  portraitImage: string;
  portraitAlt: string;
  contact: {
    email: string | null;
    whatsAppPhone: string | null;
    weChatContactNumber: string | null;
    weChatId: string | null;
    weChatQrImage: string | null;
  };
  skills: {
    frontEnd: string[];
    backEnd: string[];
    data: string[];
  };
  projects: Array<{
    slug: string;
    title: string;
    category: string;
    summary: string;
    description: string;
    highlights: string[];
    mediaKind: "website-screenshot" | "project-artwork";
    alt: string;
    previewImage: string;
    externalUrl: string | null;
    externalLinkKind: "live-site" | "demo" | null;
    technologies: string[];
    order: number;
    status: "draft" | "published" | "archived";
  }>;
}

/**
 * Idempotently imports seed/portfolio.json without overwriting existing
 * site settings or projects that were already imported (tracked by seed_key).
 */
export async function seedFromJson(db: DbAdapter = getRawDb()): Promise<{
  settingsInserted: boolean;
  projectsInserted: number;
  projectsSkipped: number;
}> {
  const seedPath = path.join(process.cwd(), "seed", "portfolio.json");
  const raw = fs.readFileSync(seedPath, "utf8");
  const seed = JSON.parse(raw) as SeedFile;
  const now = new Date().toISOString();

  const existingSettings = await db.queryOne<{ id: string }>(
    `SELECT id FROM site_settings WHERE id = $1`,
    ["default"]
  );

  let settingsInserted = false;
  if (!existingSettings) {
    await db.execute(
      `INSERT INTO site_settings (
        id, name, role, headline, bio, education_note, locale,
        portrait_image, portrait_alt,
        email, whatsapp_phone, wechat_contact_number, wechat_id, wechat_qr_image,
        skills_json, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
      [
        "default",
        seed.name,
        seed.role,
        seed.headline,
        seed.bio,
        "Studied Computer Science at Zhejiang University of Technology.",
        seed.locale || "en",
        seed.portraitImage,
        seed.portraitAlt,
        seed.contact.email,
        seed.contact.whatsAppPhone,
        seed.contact.weChatContactNumber,
        seed.contact.weChatId,
        seed.contact.weChatQrImage,
        JSON.stringify(seed.skills),
        now,
      ]
    );
    settingsInserted = true;
  }

  let projectsInserted = 0;
  let projectsSkipped = 0;

  for (const project of seed.projects) {
    const existing = await db.queryOne<{ id: string }>(
      `SELECT id FROM projects WHERE seed_key = $1 OR slug = $2`,
      [project.slug, project.slug]
    );

    if (existing) {
      projectsSkipped += 1;
      continue;
    }

    const id = crypto.randomUUID();
    await db.execute(
      `INSERT INTO projects (
        id, slug, title, category, summary, description,
        highlights_json, technologies_json, media_kind,
        preview_image, alt, external_url, external_link_kind,
        sort_order, status, seed_key, published_at, created_at, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9,
        $10, $11, $12, $13,
        $14, $15, $16, $17, $18, $19
      )`,
      [
        id,
        project.slug,
        project.title,
        project.category,
        project.summary,
        project.description,
        JSON.stringify(project.highlights ?? []),
        JSON.stringify(project.technologies ?? []),
        project.mediaKind,
        project.previewImage,
        project.alt,
        project.externalUrl,
        project.externalLinkKind,
        project.order,
        project.status,
        project.slug,
        project.status === "published" ? now : null,
        now,
        now,
      ]
    );
    projectsInserted += 1;
  }

  return { settingsInserted, projectsInserted, projectsSkipped };
}

export async function getDb(): Promise<DbAdapter> {
  const db = getRawDb();
  if (!initPromise) {
    initPromise = (async () => {
      await runMigrations(db);
      await seedFromJson(db);
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
  return db;
}
