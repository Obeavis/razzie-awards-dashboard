import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { notFound } from "next/navigation";

import "@/app/globals.css";
import { SiteHeader } from "@/components/layout/site-header";
import { hasLocale, htmlLang, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return {
    title: { default: "Razzies", template: "%s | Razzies" },
    description: getDictionary(lang).meta.description,
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = getDictionary(lang);

  return (
    <html lang={htmlLang[lang]} className={geist.variable}>
      <body className="min-h-dvh">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-control focus:bg-primary focus:px-3 focus:py-2 focus:text-canvas"
        >
          {dictionary.skipToContent}
        </a>
        <SiteHeader lang={lang} dictionary={dictionary} />
        <main
          id="content"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl px-4 py-8 focus:outline-none sm:px-6 lg:px-10"
        >
          {children}
        </main>
      </body>
    </html>
  );
}
