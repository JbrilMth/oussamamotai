import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { getLocalUploadsDir, isValidUploadKey } from "./storage";

const dimensionCache = new Map<string, { width: number; height: number }>();

/**
 * Resolves the natural pixel width & height of a local portfolio or uploaded image.
 * Returns null for external URLs or missing files.
 */
export async function resolveLocalImageDimensions(
  src: string | null | undefined
): Promise<{ width: number; height: number } | null> {
  if (!src) return null;

  const cached = dimensionCache.get(src);
  if (cached) return cached;

  let filePath: string | null = null;
  if (src.startsWith("/api/uploads/")) {
    const key = src.slice("/api/uploads/".length);
    if (!isValidUploadKey(key)) return null;
    filePath = path.join(getLocalUploadsDir(), key);
  } else if (src.startsWith("/portfolio/")) {
    const rel = src.slice(1);
    if (rel.includes("..") || rel.includes("\\")) return null;
    filePath = path.join(process.cwd(), "public", rel);
  }

  if (!filePath || !fs.existsSync(/*turbopackIgnore: true*/ filePath)) return null;

  try {
    const meta = await sharp(/*turbopackIgnore: true*/ filePath).metadata();
    if (meta.width && meta.height) {
      const dims = { width: meta.width, height: meta.height };
      dimensionCache.set(src, dims);
      return dims;
    }
  } catch {
    return null;
  }

  return null;
}
