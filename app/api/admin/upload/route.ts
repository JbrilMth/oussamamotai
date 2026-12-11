import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  MAX_UPLOAD_BYTES,
  StorageConfigError,
  UploadValidationError,
  validateAndStoreImage,
} from "@/lib/storage";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Image exceeds the 8 MB upload size limit." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const result = await validateAndStoreImage(buffer);

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof UploadValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    if (err instanceof StorageConfigError) {
      console.error("[upload] Storage configuration error:", err.message);
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    console.error("[upload] Failed to process uploaded image:", err);
    return NextResponse.json(
      { error: "Failed to process uploaded image." },
      { status: 500 }
    );
  }
}
