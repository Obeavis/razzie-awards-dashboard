import { Suspense } from "react";

import { DataTable } from "@/components/dashboard/data-table";
import { LoadFailure } from "@/components/dashboard/load-failure";
import { Panel, PanelSkeleton } from "@/components/dashboard/panel";
import { getTopStudios } from "@/features/movies/dashboard-data";
import type { Dictionary } from "@/i18n/dictionaries/pt";
import { settle } from "@/lib/settle";

type Texts = Dictionary["dashboard"];

export async function StudiosTable({ texts }: { texts: Texts }) {
  const result = await settle(getTopStudios());
  if (!result.ok) return <LoadFailure rows={3} texts={texts} />;

  return (
    <DataTable
      caption={texts.studios.title}
      columns={[{ label: texts.studios.studio }, { label: texts.studios.wins, align: "right" }]}
      rows={result.data.map(({ name, winCount }) => [name, winCount])}
    />
  );
}

export function StudiosPanel({ texts }: { texts: Texts }) {
  return (
    <Panel id="studios" title={texts.studios.title}>
      <Suspense fallback={<PanelSkeleton label={texts.loading} rows={3} />}>
        <StudiosTable texts={texts} />
      </Suspense>
    </Panel>
  );
}
