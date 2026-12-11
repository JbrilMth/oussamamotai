import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getAdminSession } from "@/lib/auth";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  getStorageMode,
  isBlobStorageConfigured,
  MAX_UPLOAD_BYTES,
} from "@/lib/storage";

const SAFE_BLOB_PATHNAME_RE =
  /^portfolio-uploads\/[a-z0-9-]+\.(jpg|jpeg|png|webp)$/i;

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    mode: getStorageMode(),
    maxBytes: MAX_UPLOAD_BYTES,
    allowedContentTypes: ALLOWED_IMAGE_MIME_TYPES,
  });
}

export async function POST(request: Request) {
  let body: HandleUploadBody;
  try {
    body = (await request.json()) as HandleUploadBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid upload token request." },
      { status: 400 }
    );
  }

  if (!isBlobStorageConfigured()) {
    console.error(
      "[upload/blob] BLOB_READ_WRITE_TOKEN is not configured in server environment."
    );
    return NextResponse.json(
      {
        error:
          "Durable image storage is not configured. Add a Vercel Blob store (BLOB_READ_WRITE_TOKEN) in Vercel Settings.",
      },
      { status: 503 }
    );
  }

  // Require an authenticated owner session whenever issuing a client upload token
  if (body.type === "blob.generate-client-token") {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const session = await getAdminSession();
        if (!session) {
          throw new Error("Unauthorized");
        }

        if (!SAFE_BLOB_PATHNAME_RE.test(pathname)) {
          throw new Error(
            "Invalid upload destination key. Only JPEG, PNG, and WebP files are allowed."
          );
        }

        return {
          allowedContentTypes: [...ALLOWED_IMAGE_MIME_TYPES],
          maximumSizeInBytes: MAX_UPLOAD_BYTES,
          validUntil: Date.now() + 5 * 60 * 1000, // 5-minute short-lived token
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({
            uploadedBy: session.email,
          }),
        };
      },
      onUploadCompleted: async ({ blob }) => {
        console.log("[upload/blob] Direct upload completed:", blob.url);
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to initialize upload.";
    console.error("[upload/blob] Error handling upload:", err);
    const status = message === "Unauthorized" ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
