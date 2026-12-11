import type { Metadata, Viewport } from "next";
import { Anybody, Geist, Geist_Mono } from "next/font/google";
import { MotionConfig } from "framer-motion";
import { siteConfig } from "@/config/site";
import { AudioProvider } from "@/components/AudioProvider";
import { FloatingMusicPlayer } from "@/components/FloatingMusicPlayer";
import { SakuraCanvas } from "@/components/SakuraCanvas";
import { PageTransitionProvider } from "@/components/PageTransitionProvider";
import { UiEffects } from "@/components/UiEffects";
import "./globals.css";

const anybody = Anybody({
  subsets: ["latin"],
  variable: "--font-anybody",
  display: "swap",
});

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: siteConfig.title,
    template: `%s · ${siteConfig.handle}`,
  },
  description: siteConfig.description,
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    url: siteConfig.siteUrl,
    siteName: siteConfig.handle,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF7F8",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${anybody.variable} ${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-[#f6c2d0] selection:text-[#1a1517]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-[#1a1517] focus:px-4 focus:py-2 focus:text-xs focus:text-white"
        >
          skip to content
        </a>
        <MotionConfig reducedMotion="user">
          <AudioProvider>
            <SakuraCanvas />
            <UiEffects />
            <PageTransitionProvider>{children}</PageTransitionProvider>
            <FloatingMusicPlayer />
          </AudioProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
