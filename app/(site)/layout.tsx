import type { Metadata, Viewport } from "next";
import { fontClassNames } from "@/lib/fonts";
import { BRAND_NAME, getMessages, getSiteUrl } from "@/lib/i18n";
import "../globals.css";

const messages = getMessages("en");
const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: messages.meta.siteTitle,
    template: messages.meta.siteTitleTemplate,
  },
  description: messages.meta.siteDescription,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: BRAND_NAME,
    title: messages.meta.siteTitle,
    description: messages.meta.ogDescription,
  },
};

export const viewport: Viewport = {
  themeColor: "#070707",
  colorScheme: "dark",
};

export default function SiteRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fontClassNames} h-full antialiased`}>
      <body className="min-h-full bg-outer text-ink flex flex-col selection:bg-crimson selection:text-ink">
        {children}
      </body>
    </html>
  );
}
