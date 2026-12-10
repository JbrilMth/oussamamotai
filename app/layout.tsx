import type { Metadata, Viewport } from "next";
import {
  Barlow_Condensed,
  Geist,
  Geist_Mono,
  Noto_Sans_SC,
} from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const notoSansSc = Noto_Sans_SC({
  variable: "--font-noto-sans-sc",
  weight: ["500", "700"],
  display: "swap",
  preload: false,
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Oussama 莫泰 — Full-Stack Web Developer",
    template: "%s | Oussama 莫泰",
  },
  description:
    "Full-Stack Web Developer building websites, e-commerce stores, and custom platforms for businesses.",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Oussama 莫泰",
    title: "Oussama 莫泰 — Full-Stack Web Developer",
    description:
      "Websites, e-commerce stores, and custom platforms built around how people actually use them.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Oussama 莫泰 — Full-Stack Web Developer",
    description:
      "Websites, e-commerce stores, and custom platforms built around how people actually use them.",
  },
};

export const viewport: Viewport = {
  themeColor: "#070707",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${barlowCondensed.variable} ${notoSansSc.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-outer text-ink flex flex-col selection:bg-crimson selection:text-ink">
        {children}
      </body>
    </html>
  );
}
