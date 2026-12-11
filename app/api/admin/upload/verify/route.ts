import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  StorageConfigError,
  UploadValidationError,
  verifyUploadedBlobUrl,
} from "@/lib/storage";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { url?: unknown };
    const url = typeof body.url === "string" ? body.url.trim() : "";
    if (!url) {
      return NextResponse.json(
        { error: "Uploaded image URL is required." },
        { status: 400 }
      );
    }

    const result = await verifyUploadedBlobUrl(url);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    if (err instanceof UploadValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    if (err instanceof StorageConfigError) {
      console.error("[upload/verify] Storage config error:", err.message);
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    console.error("[upload/verify] Unexpected verification failure:", err);
    return NextResponse.json(
      { error: "Failed to verify uploaded image." },
      { status: 500 }
    );
  }
}
