import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export async function generateMetadata({ params }: PageProps<"/[lang]/movies">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { title, description } = getDictionary(lang).meta.movies;
  return { title, description };
}

export default async function MoviesPage({ params }: PageProps<"/[lang]/movies">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { nav } = getDictionary(lang);

  return <h1 className="text-3xl font-bold tracking-tight">{nav.movies}</h1>;
}
