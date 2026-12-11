import "./globals.css";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Geist_Mono, Manrope } from "next/font/google";
import { headers } from "next/headers";

import { personData } from "@/shared/config/content/person";

import { GoogleAnalytics } from "./components/GoogleAnalytics";
import { resolveGaMeasurementId } from "./gaMeasurementId";

/** Manrope covers Latin + Cyrillic for `lang="ru"` body copy. */
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const gaId = resolveGaMeasurementId(process.env.NEXT_PUBLIC_GA_ID);

const siteTitle = `${personData.nameRu} — ${personData.roleLine}`;
const siteDescription = `${personData.roleLine}. ${personData.description}`;

export const viewport: Viewport = {
  colorScheme: "dark",
  viewportFit: "cover",
  themeColor: "#141818",
};

export const metadata: Metadata = {
  title: {
    default: siteTitle,
    template: `%s | ${personData.nickname}`,
  },
  description: siteDescription,
  keywords: [
    "SOC",
    "AppSec",
    "information security",
    "информационная безопасность",
    "DFIR",
    "SAST",
    "OWASP",
    "Python",
    "TypeScript",
    "portfolio",
    "котиков",
    "kotikov",
    "Arsenij Kotikov",
    "Арсений Котиков",
    "hoster.by",
    "БГУИР",
  ],
  authors: [{ name: personData.name }],
  creator: personData.name,
  publisher: personData.name,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: personData.url,
    siteName: personData.nameRu,
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: "/og_image.png",
        width: 1200,
        height: 630,
        alt: siteTitle,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/og_image.png"],
  },
  alternates: {
    canonical: personData.url,
  },
  category: "portfolio",
  metadataBase: new URL(personData.url),
  icons: {
    icon: [
      {
        url: "/favicon.ico",
        type: "image/x-icon",
      },
      {
        url: "/favicon.svg",
        type: "image/svg+xml",
      },
    ],
    shortcut: "/favicon.ico",
    apple: "/logo_mobile.svg",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): Promise<React.JSX.Element> {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang="ru" style={{ colorScheme: "dark", backgroundColor: "#141818" }}>
      <body className={`${manrope.variable} ${geistMono.variable}`}>
        {children}
        {gaId !== null ? <GoogleAnalytics measurementId={gaId} nonce={nonce} /> : null}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
