import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  fetchSiteSettings,
  updateContactSettings,
  ValidationError,
} from "@/lib/db/repository";
import { revalidatePortfolio } from "@/lib/portfolio-data";
import type { ContactSettingsInput } from "@/lib/types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const settings = await fetchSiteSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as ContactSettingsInput;
    const settings = await updateContactSettings(body);
    revalidatePortfolio();
    return NextResponse.json({ settings });
  } catch (err) {
    if (err instanceof ValidationError) {
      return NextResponse.json(
        { error: err.message, field: err.field },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to update contact settings." },
      { status: 500 }
    );
  }
}
