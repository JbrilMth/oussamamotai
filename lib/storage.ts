import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp, { type Metadata } from "sharp";
import { put } from "@vercel/blob";

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB
export const MIN_IMAGE_DIMENSION = 100;
export const MAX_IMAGE_DIMENSION = 6000;
export const MAX_OUTPUT_DIMENSION = 2400;

const FORMAT_INFO: Record<
  "webp" | "png" | "jpeg",
  { ext: string; contentType: string }
> = {
  webp: { ext: "webp", contentType: "image/webp" },
  png: { ext: "png", contentType: "image/png" },
  jpeg: { ext: "jpg", contentType: "image/jpeg" },
};

export class UploadValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UploadValidationError";
  }
}

export interface UploadedImageResult {
  url: string;
  key: string;
  contentType: string;
  width: number;
  height: number;
  bytes: number;
  storage: "vercel-blob" | "local";
}

export function getLocalUploadsDir(): string {
  return (
    process.env.LOCAL_UPLOADS_DIR?.trim() ||
    path.join(process.cwd(), "data", "uploads")
  );
}

export function isValidUploadKey(key: string): boolean {
  return /^[a-z0-9-]+\.(webp|png|jpg)$/.test(key);
}

export function getContentTypeForKey(key: string): string {
  if (key.endsWith(".webp")) return "image/webp";
  if (key.endsWith(".png")) return "image/png";
  return "image/jpeg";
}

/**
 * Decodes and verifies a raster image (WebP, PNG, or JPEG), enforces size
 * and pixel bounds, strips metadata via sharp, and persists to durable storage
 * (Vercel Blob when BLOB_READ_WRITE_TOKEN is configured, otherwise local disk).
 */
export async function validateAndStoreImage(
  buffer: Buffer
): Promise<UploadedImageResult> {
  if (buffer.length === 0) {
    throw new UploadValidationError("Uploaded file is empty.");
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    throw new UploadValidationError(
      "Image exceeds the 8 MB upload size limit."
    );
  }

  let metadata: Metadata;
  try {
    metadata = await sharp(buffer, {
      failOn: "error",
      limitInputPixels: MAX_IMAGE_DIMENSION * MAX_IMAGE_DIMENSION,
    }).metadata();
  } catch {
    throw new UploadValidationError(
      "File could not be decoded as a valid WebP, PNG, or JPEG image."
    );
  }

  const format = metadata.format;
  if (format !== "webp" && format !== "png" && format !== "jpeg") {
    throw new UploadValidationError(
      "Only WebP, PNG, and JPEG images are supported."
    );
  }

  const width = metadata.width ?? 0;
  const height = metadata.height ?? 0;
  if (width < MIN_IMAGE_DIMENSION || height < MIN_IMAGE_DIMENSION) {
    throw new UploadValidationError(
      `Image must be at least ${MIN_IMAGE_DIMENSION}x${MIN_IMAGE_DIMENSION} pixels.`
    );
  }
  if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
    throw new UploadValidationError(
      `Image dimensions must not exceed ${MAX_IMAGE_DIMENSION}x${MAX_IMAGE_DIMENSION} pixels.`
    );
  }

  const formatInfo = FORMAT_INFO[format];

  // Re-encode through sharp to strip metadata, auto-orient, and cap huge resolutions
  let pipeline = sharp(buffer, { failOn: "error" })
    .rotate()
    .resize({
      width: MAX_OUTPUT_DIMENSION,
      height: MAX_OUTPUT_DIMENSION,
      fit: "inside",
      withoutEnlargement: true,
    });

  if (format === "webp") {
    pipeline = pipeline.webp({ quality: 88 });
  } else if (format === "png") {
    pipeline = pipeline.png({ compressionLevel: 8 });
  } else {
    pipeline = pipeline.jpeg({ quality: 88, mozjpeg: true });
  }

  const { data: normalizedBuffer, info } = await pipeline.toBuffer({
    resolveWithObject: true,
  });

  const safeKey = `proj-${Date.now()}-${crypto.randomBytes(8).toString("hex")}.${formatInfo.ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
    const blob = await put(`portfolio-uploads/${safeKey}`, normalizedBuffer, {
      access: "public",
      contentType: formatInfo.contentType,
      addRandomSuffix: false,
    });

    return {
      url: blob.url,
      key: safeKey,
      contentType: formatInfo.contentType,
      width: info.width,
      height: info.height,
      bytes: normalizedBuffer.length,
      storage: "vercel-blob",
    };
  }

  const uploadsDir = getLocalUploadsDir();
  await fs.mkdir(uploadsDir, { recursive: true });
  const destination = path.join(uploadsDir, safeKey);
  await fs.writeFile(destination, normalizedBuffer);

  return {
    url: `/api/uploads/${safeKey}`,
    key: safeKey,
    contentType: formatInfo.contentType,
    width: info.width,
    height: info.height,
    bytes: normalizedBuffer.length,
    storage: "local",
  };
}
