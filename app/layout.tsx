import type { Metadata } from "next";
import { headers, cookies } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import SmoothScroll from "@/components/SmoothScroll";
import Footer from "@/components/Footer";
import { TranslationProvider } from "@/context/TranslationContext";
import { Analytics } from "@vercel/analytics/next";
import {
  isValidLanguage,
  languageFromAcceptLanguage,
  languageFromCountry,
} from "@/lib/detectLanguage";
import type { Language } from "@/locales/translations";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "FRAM_CODE",
  title: "FRAM_CODE — Web Engineering & Custom Software",
  description:
    "Sitios web de alto impacto y aplicaciones a medida para negocios: reservas, dashboards, CRM y automatizaciones.",
  openGraph: {
    title: "FRAM_CODE — Web Engineering & Custom Software",
    description:
      "Sitios web de alto impacto y aplicaciones a medida para negocios: reservas, dashboards, CRM y automatizaciones.",
    siteName: "FRAM_CODE",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FRAM_CODE — Web Engineering & Custom Software",
    description:
      "Sitios web de alto impacto y aplicaciones a medida para negocios: reservas, dashboards, CRM y automatizaciones.",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [cookieStore, headersList] = await Promise.all([cookies(), headers()]);

  const savedCookieLang = cookieStore.get("app_language")?.value;
  const countryCode =
    headersList.get("x-vercel-ip-country") ??
    headersList.get("cf-ipcountry") ??
    headersList.get("x-country-code");
  const acceptLanguage = headersList.get("accept-language");

  let initialLanguage: Language = "en";
  let hasServerGeoOrCookie = false;

  if (isValidLanguage(savedCookieLang)) {
    initialLanguage = savedCookieLang;
    hasServerGeoOrCookie = true;
  } else {
    const byCountry = languageFromCountry(countryCode);
    if (byCountry) {
      initialLanguage = byCountry;
      hasServerGeoOrCookie = true;
    } else {
      const byAccept = languageFromAcceptLanguage(acceptLanguage);
      if (byAccept) {
        initialLanguage = byAccept;
      }
    }
  }

  return (
    <html
      lang={initialLanguage}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-950 text-white">
        <TranslationProvider
          initialLanguage={initialLanguage}
          hasServerGeoOrCookie={hasServerGeoOrCookie}
        >
          <SmoothScroll>
            <Header />
            {children}
            <Footer />
          </SmoothScroll>
        </TranslationProvider>
        <Analytics />
      </body>
    </html>
  );
}
