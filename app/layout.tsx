import type { Metadata, Viewport } from "next";
import { DM_Sans, Newsreader } from "next/font/google";
import "./globals.css";
import { seo, siteUrl } from "@/lib/site";

// Variable font: the "opsz" axis gives headlines the fine display cut and small text a sturdier one.
const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-serif",
});

const sans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: seo.title, template: "%s | Uke" },
  description: seo.description,
  applicationName: "Uke",
  keywords: [
    "Uke",
    "women's community Kisumu",
    "women's social club Kenya",
    "Kisumu events for women",
    "women's social collective",
    "Lake Region",
    "sisterhood",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Uke",
    title: seo.title,
    description: seo.description,
    locale: "en_KE",
  },
  twitter: {
    card: "summary_large_image",
    title: seo.title,
    description: seo.description,
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = { themeColor: "#391525", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-KE" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
