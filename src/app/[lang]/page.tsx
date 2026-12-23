import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { IntervalsPanel } from "@/components/dashboard/intervals-panel";
import { StudiosPanel } from "@/components/dashboard/studios-panel";
import { WinnersPanel } from "@/components/dashboard/winners-panel";
import { YearsPanel } from "@/components/dashboard/years-panel";
import { PageHero } from "@/components/layout/page-hero";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { title, description } = getDictionary(lang).meta.dashboard;
  return { title: { absolute: `${title} | Razzies` }, description };
}

export default async function DashboardPage({ params, searchParams }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { dashboard } = getDictionary(lang);

  return (
    <>
      <PageHero {...dashboard.hero} />
      <div className="grid gap-6 lg:grid-cols-2">
        <YearsPanel texts={dashboard} />
        <StudiosPanel texts={dashboard} />
        <IntervalsPanel lang={lang} texts={dashboard} />
        <WinnersPanel lang={lang} texts={dashboard} searchParams={searchParams} />
      </div>
    </>
  );
}
