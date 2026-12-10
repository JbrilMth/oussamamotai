import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  createProject,
  fetchAllProjectsForAdmin,
  ValidationError,
} from "@/lib/db/repository";
import { revalidatePortfolio } from "@/lib/portfolio-data";
import type { ProjectInput } from "@/lib/types";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || undefined;
  const projects = await fetchAllProjectsForAdmin(status);
  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as ProjectInput;
    const project = await createProject(body);
    revalidatePortfolio([project.slug]);
    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    if (err instanceof ValidationError) {
      return NextResponse.json(
        { error: err.message, field: err.field },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create project." },
      { status: 500 }
    );
  }
}
