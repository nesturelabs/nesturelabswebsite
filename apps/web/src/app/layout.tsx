import type { Metadata } from "next";
import { MotionConfig } from "framer-motion";
import "./globals.css";
import { poppins, inter, jetbrainsMono } from "@/lib/fonts";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { RoboSpiderMount } from "@/components/robospider/RoboSpiderMount";
import { MascotOverlay } from "@/components/mascot/svg/MascotOverlay";
import { BackgroundDepth } from "@/components/layout/BackgroundDepth";
import { VisitTracker } from "@/components/layout/VisitTracker";
import { getSiteContent } from "@/lib/data";

import { SITE_URL } from "@/lib/structuredData";
import { JsonLd } from "@/components/ui/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  const title = `${content.company.name} — ${content.hero.headline} ${content.hero.typedWords[0]}`;
  const description = content.seo.home.description;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: content.seo.home.title,
      template: `%s | ${content.company.name}`,
    },
    description,
    keywords: [
      "web development agency",
      "mobile app development",
      "AI automation agency",
      "Next.js development",
      "Colombo software agency",
    ],
    authors: [{ name: content.company.name }],
    creator: content.company.name,
    openGraph: {
      type: "website",
      locale: "en_US",
      url: SITE_URL,
      siteName: content.company.name,
      title,
      description,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: content.company.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og-image.png"],
    },
    icons: {
      icon: "/favicon.ico",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true },
    },
    alternates: {
      canonical: SITE_URL,
    },
    // Search Console's HTML-tag check: the token from Search Console → Add property → HTML tag.
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const content = await getSiteContent();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: content.company.name,
    url: SITE_URL,
    logo: `${SITE_URL}/brand/logo-dark.svg`,
    email: content.company.email,
    // The one company number (calls and WhatsApp), straight from Site Content — never a second, hard-coded one.
    telephone: content.company.whatsapp,
    contactPoint: { "@type": "ContactPoint", contactType: "customer service", telephone: content.company.whatsapp, email: content.company.email },
    address: { "@type": "PostalAddress", addressLocality: content.company.location },
    sameAs: Object.values(content.company.social).filter((v) => v && v !== "#"),
  };

  return (
    <html lang="en" className={`${poppins.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="antialiased">
        <JsonLd data={jsonLd} />
        {/* Framer Motion has its own reduced-motion handling, separate from
            the CSS `@media (prefers-reduced-motion: reduce)` rule in
            globals.css (which only zeroes plain CSS animations/transitions).
            Without this, every Framer-driven animation — the FAQ accordion's
            open/close, every section's scroll-triggered Reveal — ignores the
            setting entirely. "user" defers to the OS setting rather than
            forcing it off outright. */}
        <MotionConfig reducedMotion="user">
          <BackgroundDepth />
          <VisitTracker />
          <SiteHeader nav={content.nav} />
          {children}
          <SiteFooter content={content} />
          <FloatingActions whatsapp={content.company.whatsapp} />
          <RoboSpiderMount companyName={content.company.name} chatSpider={content.chatSpider} />
          <MascotOverlay />
        </MotionConfig>
      </body>
    </html>
  );
}
