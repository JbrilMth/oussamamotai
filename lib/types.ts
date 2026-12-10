export type ProjectStatus = "draft" | "published" | "archived";

export type MediaKind = "website-screenshot" | "project-artwork";

export type ExternalLinkKind = "live-site" | "demo";

export interface SkillsData {
  frontEnd: string[];
  backEnd: string[];
  data: string[];
}

export interface ContactSettings {
  email: string | null;
  whatsAppPhone: string | null;
  weChatContactNumber: string | null;
  weChatId: string | null;
  weChatQrImage: string | null;
}

export interface SiteSettings {
  id: string;
  name: string;
  role: string;
  headline: string;
  bio: string;
  educationNote: string | null;
  locale: string;
  portraitImage: string;
  portraitAlt: string;
  contact: ContactSettings;
  skills: SkillsData;
  updatedAt: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  highlights: string[];
  technologies: string[];
  mediaKind: MediaKind;
  previewImage: string | null;
  previewWidth: number | null;
  previewHeight: number | null;
  alt: string;
  externalUrl: string | null;
  externalLinkKind: ExternalLinkKind | null;
  order: number;
  status: ProjectStatus;
  seedKey: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectInput {
  title: string;
  slug?: string;
  category?: string;
  summary?: string;
  description?: string;
  highlights?: string[];
  technologies?: string[];
  mediaKind?: MediaKind;
  previewImage?: string | null;
  previewWidth?: number | null;
  previewHeight?: number | null;
  alt?: string;
  externalUrl?: string | null;
  externalLinkKind?: ExternalLinkKind | null;
  order?: number;
  status?: ProjectStatus;
}

export interface ContactSettingsInput {
  email?: string | null;
  whatsAppPhone?: string | null;
  weChatContactNumber?: string | null;
  weChatId?: string | null;
  weChatQrImage?: string | null;
}
