import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { generatePageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";
import { Shell } from "@/components/layout/shell";
import { SplashScreen } from "@/components/splash/splash-screen";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const defaultTitle = "Empire Drop Taxi — One-way outstation cabs across Tamil Nadu";

const defaultMetadata = generatePageMetadata({
  title: defaultTitle,
  description: site.description,
  canonical: "/",
  keywords: [
    "taxi service in Cuddalore",
    "cab service in Cuddalore",
    "one way drop taxi Tamil Nadu",
    "outstation taxi Cuddalore",
    "Chennai to Pondicherry cab",
    "Trichy to Madurai taxi",
  ],
  openGraph: {
    images: [{ url: "/images/editorial/hero.jpg", width: 2400, height: 1400, alt: "A car on an open highway in South India" }],
  },
  twitter: { images: ["/images/editorial/hero.jpg"] },
});

export const metadata: Metadata = {
  ...defaultMetadata,
  metadataBase: new URL(site.url),
  title: { default: defaultTitle, template: `%s | ${site.name}` },
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export const viewport: Viewport = {
  themeColor: "#FEC316",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={inter.variable}>
      <body className={inter.className}>
        <SplashScreen />
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
