import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import {
  getContentTypeForKey,
  getLocalUploadsDir,
  isValidUploadKey,
} from "@/lib/storage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ key: string }> }
) {
  const { key } = await context.params;
  if (!isValidUploadKey(key)) {
    return NextResponse.json({ error: "Invalid asset key." }, { status: 400 });
  }

  const uploadsDir = path.resolve(getLocalUploadsDir());
  const filePath = path.resolve(uploadsDir, key);
  if (!filePath.startsWith(uploadsDir + path.sep)) {
    return NextResponse.json({ error: "Invalid asset path." }, { status: 400 });
  }

  try {
    const data = await fs.readFile(filePath);
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": getContentTypeForKey(key),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Asset not found." }, { status: 404 });
  }
}
