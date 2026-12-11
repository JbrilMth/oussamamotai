import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/i18n";
import { getPublicProjects } from "@/lib/portfolio-data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const projects = await getPublicProjects();

  const latestUpdate = projects.reduce<Date | undefined>((latest, p) => {
    const d = new Date(p.updatedAt);
    return !latest || d > latest ? d : latest;
  }, undefined);

  const alternates = {
    languages: {
      en: `${baseUrl}/en`,
      "zh-CN": `${baseUrl}/zh`,
    },
  };

  return [
    {
      url: `${baseUrl}/en`,
      lastModified: latestUpdate,
      changeFrequency: "weekly",
      priority: 1,
      alternates,
    },
    {
      url: `${baseUrl}/zh`,
      lastModified: latestUpdate,
      changeFrequency: "weekly",
      priority: 1,
      alternates,
    },
  ];
}
