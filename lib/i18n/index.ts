import type { Project } from "../types";
import type { AppLocale } from "./config";
import { enMessages } from "./messages/en";
import { zhCnMessages } from "./messages/zh-CN";
import type { Messages } from "./types";

export * from "./config";
export type { Messages } from "./types";

export function getMessages(locale: AppLocale): Messages {
  return locale === "zh-CN" ? zhCnMessages : enMessages;
}

export function translateCategory(
  rawCategory: string | null | undefined,
  messages: Messages
): string {
  const trimmed = (rawCategory ?? "").trim();
  if (!trimmed) return "";
  const key = trimmed.toLowerCase();
  if (key === "e-commerce" || key === "ecommerce") {
    return messages.work.categories.ecommerce;
  }
  if (key === "brand website") {
    return messages.work.categories.brandWebsite;
  }
  if (key === "product website") {
    return messages.work.categories.productWebsite;
  }
  if (key === "web app" || key === "custom platform") {
    return messages.work.categories.webApp;
  }
  return trimmed;
}

export interface LocalizedProjectView {
  title: string;
  category: string;
  summary: string;
  description: string;
  highlights: string[];
  alt: string;
}

export function getLocalizedProjectView(
  project: Project,
  locale: AppLocale
): LocalizedProjectView {
  const messages = getMessages(locale);
  if (locale === "zh-CN") {
    return {
      title: project.titleZh?.trim() || project.title,
      category: translateCategory(project.category, messages),
      summary: project.summaryZh?.trim() || project.summary,
      description: project.descriptionZh?.trim() || project.description,
      highlights:
        project.highlightsZh && project.highlightsZh.length > 0
          ? project.highlightsZh
          : project.highlights,
      alt: project.altZh?.trim() || project.alt || project.title,
    };
  }

  return {
    title: project.title,
    category: translateCategory(project.category, messages),
    summary: project.summary,
    description: project.description,
    highlights: project.highlights,
    alt: project.alt || project.title,
  };
}
