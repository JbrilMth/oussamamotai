import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  fetchProjectByIdForAdmin,
  updateProject,
  ValidationError,
} from "@/lib/db/repository";
import { revalidatePortfolio } from "@/lib/portfolio-data";
import type { ProjectInput } from "@/lib/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const project = await fetchProjectByIdForAdmin(id);
  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }
  return NextResponse.json({ project });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const body = (await request.json()) as ProjectInput;
    const { project, previousSlug } = await updateProject(id, body);
    revalidatePortfolio([project.slug, previousSlug]);
    return NextResponse.json({ project });
  } catch (err) {
    if (err instanceof ValidationError) {
      const status = err.message === "Project not found." ? 404 : 400;
      return NextResponse.json(
        { error: err.message, field: err.field },
        { status }
      );
    }
    return NextResponse.json(
      { error: "Failed to update project." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const existing = await fetchProjectByIdForAdmin(id);
    if (!existing) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }
    // Archive without losing the record
    const { project } = await updateProject(id, {
      title: existing.title,
      status: "archived",
    });
    revalidatePortfolio([project.slug]);
    return NextResponse.json({ project });
  } catch (err) {
    if (err instanceof ValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Failed to archive project." },
      { status: 500 }
    );
  }
}
