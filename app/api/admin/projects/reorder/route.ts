import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { reorderProjects } from "@/lib/db/repository";
import { revalidatePortfolio } from "@/lib/portfolio-data";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { orderedIds?: unknown };
    if (
      !Array.isArray(body.orderedIds) ||
      body.orderedIds.some((id) => typeof id !== "string" || !id.trim())
    ) {
      return NextResponse.json(
        { error: "orderedIds must be an array of project IDs." },
        { status: 400 }
      );
    }

    const projects = await reorderProjects(body.orderedIds as string[]);
    revalidatePortfolio(projects.map((p) => p.slug));
    return NextResponse.json({ projects });
  } catch {
    return NextResponse.json(
      { error: "Failed to reorder projects." },
      { status: 500 }
    );
  }
}
