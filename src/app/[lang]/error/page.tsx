import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ErrorView, errorActionClassName, RetryIcon } from "@/components/layout/error-view";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export async function generateMetadata({ params }: PageProps<"/[lang]/error">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { title: getDictionary(lang).error.title, robots: { index: false } };
}

export default async function ErrorPreviewPage({ params }: PageProps<"/[lang]/error">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { error } = getDictionary(lang);

  return (
    <ErrorView
      texts={error}
      action={
        <Link href={`/${lang}`} className={errorActionClassName}>
          <RetryIcon />
          {error.retry}
        </Link>
      }
    />
  );
}
