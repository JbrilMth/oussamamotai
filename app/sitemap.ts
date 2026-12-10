import type { MetadataRoute } from "next";
import { getPublicProjects } from "@/lib/portfolio-data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "http://localhost:3000";
  const projects = await getPublicProjects();

  const latestUpdate = projects.reduce<Date | undefined>((latest, p) => {
    const d = new Date(p.updatedAt);
    return !latest || d > latest ? d : latest;
  }, undefined);

  return [
    {
      url: baseUrl,
      lastModified: latestUpdate,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
