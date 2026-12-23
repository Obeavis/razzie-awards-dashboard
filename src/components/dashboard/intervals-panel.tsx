import { Suspense } from "react";

import { LoadFailure } from "@/components/dashboard/load-failure";
import { Panel, PanelSkeleton } from "@/components/dashboard/panel";
import { getProducerIntervals } from "@/features/movies/dashboard-data";
import type { ProducerIntervals } from "@/features/movies/schemas";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/pt";
import { fill, plural } from "@/i18n/format";
import { settle } from "@/lib/settle";

type Texts = Dictionary["dashboard"];

function IntervalList({
  lang,
  texts,
  heading,
  items,
}: {
  lang: Locale;
  texts: Texts;
  heading: string;
  items: ProducerIntervals["max"];
}) {
  return (
    <div>
      <h3 className="text-sm font-medium text-foreground-muted">{heading}</h3>
      <ul className="mt-2 divide-y divide-line">
        {items.map(({ producer, interval, previousWin, followingWin }) => (
          <li key={`${producer}-${previousWin}`} className="py-3">
            <p className="font-semibold">{producer}</p>
            <p className="tabular-nums text-foreground-muted">
              <span className="text-foreground">{plural(lang, interval, texts.intervals.years)}</span>,{" "}
              {fill(texts.intervals.span, { previous: previousWin, following: followingWin })}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function IntervalsContent({ lang, texts }: { lang: Locale; texts: Texts }) {
  const result = await settle(getProducerIntervals());
  if (!result.ok) return <LoadFailure rows={4} texts={texts} />;

  return (
    <div className="space-y-5">
      <IntervalList lang={lang} texts={texts} heading={texts.intervals.longest} items={result.data.max} />
      <IntervalList lang={lang} texts={texts} heading={texts.intervals.shortest} items={result.data.min} />
    </div>
  );
}

export function IntervalsPanel({ lang, texts }: { lang: Locale; texts: Texts }) {
  return (
    <Panel id="intervals" title={texts.intervals.title}>
      <Suspense fallback={<PanelSkeleton label={texts.loading} rows={4} />}>
        <IntervalsContent lang={lang} texts={texts} />
      </Suspense>
    </Panel>
  );
}
