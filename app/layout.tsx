import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono, Noto_Sans_Bengali } from "next/font/google";
import { Suspense } from "react";
import { LanguageProvider } from "@/components/language-provider";
import { SiteHeader } from "@/components/site-header";
import { getLocale } from "@/lib/i18n-server";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Headings ("font-display"): a soft serif for the orchard look.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const notoBengali = Noto_Sans_Bengali({
  variable: "--font-bengali",
  subsets: ["bengali"],
});

export const metadata: Metadata = {
  title: "Orchiva · Mangoes straight from the orchard",
  description: "See your mangoes before you buy, and your own box before it ships.",
};

async function LocalizedShell({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <LanguageProvider initialLocale={locale}>
      <SiteHeader />
      {children}
    </LanguageProvider>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} ${notoBengali.variable} h-full antialiased`}
    >
      <body className="orchard-leaf-bg flex min-h-full flex-col bg-cream text-ink">
        <Suspense fallback={<div className="min-h-screen bg-cream" />}>
          <LocalizedShell>{children}</LocalizedShell>
        </Suspense>
      </body>
    </html>
  );
}
