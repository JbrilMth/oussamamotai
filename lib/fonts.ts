import {
  Barlow_Condensed,
  Geist,
  Geist_Mono,
  Noto_Sans_SC,
} from "next/font/google";

export const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

export const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

export const notoSansSc = Noto_Sans_SC({
  variable: "--font-noto-sans-sc",
  weight: ["500", "700"],
  display: "swap",
  preload: false,
});

export const fontClassNames = `${geistSans.variable} ${geistMono.variable} ${barlowCondensed.variable} ${notoSansSc.variable}`;
