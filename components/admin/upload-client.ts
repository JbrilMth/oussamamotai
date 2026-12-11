"use client";

import { upload } from "@vercel/blob/client";

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const MIN_DIMENSION = 100;
const MAX_DIMENSION = 6000;

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export interface VerifiedUploadResult {
  url: string;
  width: number;
  height: number;
  contentType: string;
  bytes: number;
}

async function decodeImageDimensionsInBrowser(
  file: File
): Promise<{ width: number; height: number }> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      const dims = { width: bitmap.width, height: bitmap.height };
      bitmap.close();
      return dims;
    } catch {
      throw new Error(
        "This file could not be read as a valid JPEG, PNG, or WebP image."
      );
    }
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(
        new Error(
          "This file could not be read as a valid JPEG, PNG, or WebP image."
        )
      );
    };
    img.src = objectUrl;
  });
}

function uploadViaLocalApi(
  file: File,
  onProgress?: (pct: number) => void
): Promise<VerifiedUploadResult> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/upload");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const pct = Math.max(
          5,
          Math.min(95, Math.round((event.loaded / event.total) * 100))
        );
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText) as Partial<VerifiedUploadResult> & {
          error?: string;
        };
        if (
          xhr.status >= 200 &&
          xhr.status < 300 &&
          data.url &&
          typeof data.width === "number" &&
          typeof data.height === "number"
        ) {
          resolve({
            url: data.url,
            width: data.width,
            height: data.height,
            contentType: data.contentType || file.type,
            bytes: data.bytes || file.size,
          });
        } else {
          reject(new Error(data.error || `Upload failed (HTTP ${xhr.status}).`));
        }
      } catch {
        reject(new Error("Unexpected server response during image upload."));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Network error while uploading image."));
    };

    xhr.send(formData);
  });
}

/**
 * Validates a file as a readable JPEG/PNG/WebP image within 8 MB, uploads directly
 * to Vercel Blob (supporting up to 8 MB without serverless body limits) when
 * configured, verifies the stored image server-side, and returns its URL & dimensions.
 */
export async function uploadAdminImage(
  file: File,
  onProgress?: (pct: number) => void
): Promise<VerifiedUploadResult> {
  if (file.size === 0) {
    throw new Error("The selected file is empty.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Image exceeds the 8 MB upload size limit.");
  }

  const ext = MIME_TO_EXT[file.type];
  if (!ext) {
    throw new Error("Only JPEG, PNG, and WebP images are supported.");
  }

  onProgress?.(5);
  const localDims = await decodeImageDimensionsInBrowser(file);
  if (localDims.width < MIN_DIMENSION || localDims.height < MIN_DIMENSION) {
    throw new Error(
      `Image must be at least ${MIN_DIMENSION}x${MIN_DIMENSION} pixels.`
    );
  }
  if (localDims.width > MAX_DIMENSION || localDims.height > MAX_DIMENSION) {
    throw new Error(
      `Image dimensions must not exceed ${MAX_DIMENSION}x${MAX_DIMENSION} pixels.`
    );
  }

  onProgress?.(10);
  const modeRes = await fetch("/api/admin/upload/blob", {
    method: "GET",
    cache: "no-store",
  });
  if (modeRes.status === 401) {
    throw new Error("Your admin session has expired. Please sign in again.");
  }
  if (!modeRes.ok) {
    throw new Error("Could not check image storage configuration.");
  }

  const { mode } = (await modeRes.json()) as {
    mode: "vercel-blob" | "local" | "unconfigured";
  };

  if (mode === "unconfigured") {
    throw new Error(
      "Durable image storage is not configured on this deployment. Add a Vercel Blob store (BLOB_READ_WRITE_TOKEN) in Vercel Settings and redeploy."
    );
  }

  if (mode === "local") {
    const localResult = await uploadViaLocalApi(file, onProgress);
    onProgress?.(100);
    return localResult;
  }

  // Direct browser -> Vercel Blob upload with short-lived server-issued token
  const safeName = `portfolio-uploads/proj-${Date.now()}.${ext}`;
  const blob = await upload(safeName, file, {
    access: "public",
    handleUploadUrl: "/api/admin/upload/blob",
    contentType: file.type,
    multipart: file.size > 4 * 1024 * 1024,
    onUploadProgress: (progress) => {
      const scaled = Math.max(
        15,
        Math.min(90, Math.round(15 + progress.percentage * 0.75))
      );
      onProgress?.(scaled);
    },
  });

  onProgress?.(94);

  // Server-side verification confirms the stored blob is a readable image
  const verifyRes = await fetch("/api/admin/upload/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: blob.url }),
  });
  const verified = (await verifyRes.json()) as Partial<VerifiedUploadResult> & {
    error?: string;
  };
  if (
    !verifyRes.ok ||
    !verified.url ||
    typeof verified.width !== "number" ||
    typeof verified.height !== "number"
  ) {
    throw new Error(
      verified.error || "Uploaded image failed server verification."
    );
  }

  onProgress?.(100);
  return {
    url: verified.url,
    width: verified.width,
    height: verified.height,
    contentType: verified.contentType || file.type,
    bytes: verified.bytes || file.size,
  };
}
