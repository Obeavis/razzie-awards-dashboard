import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Panel, PanelSkeleton } from "@/components/dashboard/panel";
import { PageHero } from "@/components/layout/page-hero";
import { MoviesBrowser } from "@/components/movies/movies-browser";
import { MoviesResult } from "@/components/movies/movies-result";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export async function generateMetadata({ params }: PageProps<"/[lang]/movies">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { title, description } = getDictionary(lang).meta.movies;
  return { title, description };
}

export default async function MoviesPage({ params, searchParams }: PageProps<"/[lang]/movies">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { movies, dashboard } = getDictionary(lang);
  const { loading, filters } = movies;

  return (
    <>
      <PageHero eyebrow={dashboard.hero.eyebrow} title={movies.title} subtitle={movies.subtitle} />
      <Panel id="movies" title={movies.panelTitle}>
        <Suspense fallback={<PanelSkeleton label={loading} rows={6} instant />}>
          <MoviesBrowser
            action={`/${lang}/movies`}
            searchParams={searchParams}
            texts={{ loading, loadError: dashboard.loadError, filters }}
          >
            <Suspense fallback={<PanelSkeleton label={loading} rows={6} instant />}>
              <MoviesResult texts={movies} loadError={dashboard.loadError} searchParams={searchParams} />
            </Suspense>
          </MoviesBrowser>
        </Suspense>
      </Panel>
    </>
  );
}
