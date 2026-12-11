import { cacheLife, cacheTag, revalidatePath, revalidateTag } from "next/cache";
import {
  fetchPublishedProjects,
  fetchSiteSettings,
} from "./db/repository";
import type { Project, SiteSettings } from "./types";

export const CACHE_TAGS = {
  portfolio: "portfolio",
  projects: "projects",
  settings: "site-settings",
} as const;

export async function getPublicSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(CACHE_TAGS.portfolio, CACHE_TAGS.settings);
  cacheLife("max");
  return fetchSiteSettings();
}

export async function getPublicProjects(): Promise<Project[]> {
  "use cache";
  cacheTag(CACHE_TAGS.portfolio, CACHE_TAGS.projects);
  cacheLife("max");
  return fetchPublishedProjects();
}

/**
 * Invalidates public cached data immediately after admin mutations
 * so changes appear on the live site without redeploying.
 */
export function revalidatePortfolio(
  _slugs: Array<string | null | undefined> = []
): void {
  void _slugs;
  revalidateTag(CACHE_TAGS.portfolio, { expire: 0 });
  revalidateTag(CACHE_TAGS.projects, { expire: 0 });
  revalidateTag(CACHE_TAGS.settings, { expire: 0 });

  revalidatePath("/");
  revalidatePath("/en");
  revalidatePath("/zh");
  revalidatePath("/sitemap.xml");
}
