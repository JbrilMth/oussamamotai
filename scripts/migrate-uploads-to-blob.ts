import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { put } from "@vercel/blob";
import { loadProjectEnv } from "./load-env";
import { getRawDb, runMigrations } from "../lib/db/client";
import {
  getContentTypeForKey,
  getLocalUploadsDir,
  isBlobStorageConfigured,
  isValidUploadKey,
} from "../lib/storage";

loadProjectEnv();

interface ProjectUploadRow {
  id: string;
  slug: string;
  title: string;
  preview_image: string | null;
  preview_width: number | null;
  preview_height: number | null;
}

async function main() {
  if (!isBlobStorageConfigured()) {
    throw new Error(
      "BLOB_READ_WRITE_TOKEN is not set. Add your Vercel Blob token to .env.local or the shell environment first."
    );
  }

  const db = getRawDb();
  const uploadsDir = getLocalUploadsDir();

  try {
    await runMigrations(db);
    const rows = await db.query<ProjectUploadRow>(
      `SELECT id, slug, title, preview_image, preview_width, preview_height
       FROM projects
       ORDER BY sort_order ASC`
    );

    const migrated: Array<{
      slug: string;
      title: string;
      url: string;
      width: number;
      height: number;
    }> = [];
    const missing: Array<{ slug: string; title: string; previewImage: string }> =
      [];
    const alreadyDurable: string[] = [];

    for (const row of rows) {
      if (!row.preview_image) continue;

      if (row.preview_image.startsWith("https://")) {
        alreadyDurable.push(row.slug);
        continue;
      }

      if (!row.preview_image.startsWith("/api/uploads/")) {
        alreadyDurable.push(row.slug);
        continue;
      }

      const key = row.preview_image.slice("/api/uploads/".length);
      if (!isValidUploadKey(key)) {
        missing.push({
          slug: row.slug,
          title: row.title,
          previewImage: row.preview_image,
        });
        continue;
      }

      const localPath = path.join(uploadsDir, key);
      if (!fs.existsSync(localPath)) {
        missing.push({
          slug: row.slug,
          title: row.title,
          previewImage: row.preview_image,
        });
        continue;
      }

      const buffer = fs.readFileSync(localPath);
      const meta = await sharp(buffer).metadata();
      const width = meta.width ?? row.preview_width ?? 1888;
      const height = meta.height ?? row.preview_height ?? 890;
      const contentType = getContentTypeForKey(key);

      const blob = await put(`portfolio-uploads/${key}`, buffer, {
        access: "public",
        contentType,
        addRandomSuffix: false,
        allowOverwrite: true,
      });

      await db.execute(
        `UPDATE projects
         SET preview_image = $1,
             preview_width = $2,
             preview_height = $3,
             updated_at = $4
         WHERE id = $5`,
        [blob.url, width, height, new Date().toISOString(), row.id]
      );

      migrated.push({
        slug: row.slug,
        title: row.title,
        url: blob.url,
        width,
        height,
      });
    }

    console.log("MIGRATED:", JSON.stringify(migrated, null, 2));
    console.log("ALREADY_DURABLE:", JSON.stringify(alreadyDurable));
    console.log("MISSING_ORIGINALS:", JSON.stringify(missing, null, 2));
  } finally {
    await db.close();
  }
}

main().catch((err) => {
  console.error("Blob migration failed:", err);
  process.exit(1);
});
