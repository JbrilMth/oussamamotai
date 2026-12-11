import { notFound } from "next/navigation";
import { PortfolioPageView } from "@/components/PortfolioPageView";
import { slugToLocale } from "@/lib/i18n";
import {
  getPublicProjects,
  getPublicSiteSettings,
} from "@/lib/portfolio-data";

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "zh" }];
}

export default async function LocalizedHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawSlug } = await params;
  const locale = slugToLocale(rawSlug);
  if (!locale) {
    notFound();
  }

  const [settings, projects] = await Promise.all([
    getPublicSiteSettings(),
    getPublicProjects(),
  ]);

  return (
    <PortfolioPageView
      locale={locale}
      settings={settings}
      projects={projects}
    />
  );
}
