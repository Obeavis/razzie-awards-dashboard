import { Suspense } from "react";

import { DataTable } from "@/components/dashboard/data-table";
import { LoadFailure } from "@/components/dashboard/load-failure";
import { Panel, PanelSkeleton } from "@/components/dashboard/panel";
import { getYearsWithMultipleWinners } from "@/features/movies/dashboard-data";
import type { Dictionary } from "@/i18n/dictionaries/pt";
import { settle } from "@/lib/settle";

type Texts = Dictionary["dashboard"];

export async function YearsTable({ texts }: { texts: Texts }) {
  const result = await settle(getYearsWithMultipleWinners());
  if (!result.ok) return <LoadFailure rows={3} texts={texts} />;

  return (
    <DataTable
      caption={texts.years.title}
      columns={[{ label: texts.years.year }, { label: texts.years.winners, align: "right" }]}
      rows={result.data.map(({ year, winnerCount }) => [year, winnerCount])}
    />
  );
}

export function YearsPanel({ texts }: { texts: Texts }) {
  return (
    <Panel id="years" title={texts.years.title}>
      <Suspense fallback={<PanelSkeleton label={texts.loading} rows={3} />}>
        <YearsTable texts={texts} />
      </Suspense>
    </Panel>
  );
}
