import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { fontClassNames } from "@/lib/fonts";
import {
  BRAND_NAME,
  getMessages,
  getSiteUrl,
  localeToSlug,
  slugToLocale,
} from "@/lib/i18n";
import "../../globals.css";

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "zh" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawSlug } = await params;
  const locale = slugToLocale(rawSlug) ?? "en";
  const slug = localeToSlug(locale);
  const messages = getMessages(locale);
  const siteUrl = getSiteUrl();

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: messages.meta.siteTitle,
      template: messages.meta.siteTitleTemplate,
    },
    description: messages.meta.siteDescription,
    alternates: {
      canonical: `/${slug}`,
      languages: {
        en: "/en",
        "zh-CN": "/zh",
        "x-default": "/en",
      },
    },
    openGraph: {
      type: "website",
      locale: locale === "zh-CN" ? "zh_CN" : "en_US",
      alternateLocale: locale === "zh-CN" ? ["en_US"] : ["zh_CN"],
      url: `${siteUrl}/${slug}`,
      siteName: BRAND_NAME,
      title: messages.meta.siteTitle,
      description: messages.meta.ogDescription,
    },
    twitter: {
      card: "summary_large_image",
      title: messages.meta.siteTitle,
      description: messages.meta.ogDescription,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#070707",
  colorScheme: "dark",
};

export default async function LocalizedRootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawSlug } = await params;
  const locale = slugToLocale(rawSlug);
  if (!locale) {
    notFound();
  }

  return (
    <html lang={locale} className={`${fontClassNames} h-full antialiased`}>
      <body className="min-h-full bg-outer text-ink flex flex-col selection:bg-crimson selection:text-ink">
        {children}
      </body>
    </html>
  );
}
