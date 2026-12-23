import { Suspense } from "react";

import { DataTable } from "@/components/dashboard/data-table";
import { LoadFailure } from "@/components/dashboard/load-failure";
import { Panel, PanelMessage, PanelSkeleton } from "@/components/dashboard/panel";
import { WinnersSearch } from "@/components/dashboard/winners-search";
import { getWinnersByYear } from "@/features/movies/dashboard-data";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/pt";
import { fill } from "@/i18n/format";
import { firstParam, type SearchParams } from "@/lib/search-params";
import { settle } from "@/lib/settle";

type Texts = Dictionary["dashboard"];

export async function WinnersResult({
  texts,
  searchParams,
}: {
  texts: Texts;
  searchParams: Promise<SearchParams>;
}) {
  const { year } = await searchParams;
  const value = firstParam(year);
  if (!value) return <PanelMessage>{texts.winners.hint}</PanelMessage>;

  const result = await settle(getWinnersByYear(value));
  if (!result.ok) return <LoadFailure rows={2} texts={texts} />;
  if (result.data.status === "invalid") return <PanelMessage>{texts.winners.invalid}</PanelMessage>;

  const winners = result.data.winners;
  if (winners.length === 0) {
    return <PanelMessage>{fill(texts.winners.empty, { year: value })}</PanelMessage>;
  }

  return (
    <DataTable
      caption={`${texts.winners.title}: ${value}`}
      columns={[{ label: texts.winners.id }, { label: texts.winners.year }, { label: texts.winners.movie }]}
      rows={winners.map(({ id, year: movieYear, title }) => [id, movieYear, title])}
    />
  );
}

export function WinnersPanel({
  lang,
  texts,
  searchParams,
}: {
  lang: Locale;
  texts: Texts;
  searchParams: Promise<SearchParams>;
}) {
  return (
    <Panel id="winners" title={texts.winners.title}>
      <WinnersSearch
        action={`/${lang}`}
        texts={{
          label: texts.winners.label,
          placeholder: texts.winners.placeholder,
          submit: texts.winners.submit,
          loading: texts.loading,
          loadError: texts.loadError,
        }}
      >
        <Suspense fallback={<PanelSkeleton label={texts.loading} rows={2} />}>
          <WinnersResult texts={texts} searchParams={searchParams} />
        </Suspense>
      </WinnersSearch>
    </Panel>
  );
}
