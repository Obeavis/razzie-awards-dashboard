import { LoadFailure } from "@/components/dashboard/load-failure";
import { PanelMessage } from "@/components/dashboard/panel";
import { MoviesTable } from "@/components/movies/movies-table";
import { Pagination } from "@/components/movies/pagination";
import { ResultAnnouncement } from "@/components/movies/result-announcement";
import { getMoviesPage } from "@/features/movies/movies-list-data";
import type { Dictionary } from "@/i18n/dictionaries/pt";
import { fill } from "@/i18n/format";
import { firstParam, type SearchParams } from "@/lib/search-params";
import { settle } from "@/lib/settle";

export async function MoviesResult({
  texts,
  loadError,
  searchParams,
}: {
  texts: Dictionary["movies"];
  loadError: Dictionary["dashboard"]["loadError"];
  searchParams: Promise<SearchParams>;
}) {
  const { page, size, year, winner } = await searchParams;

  const result = await settle(
    getMoviesPage({ page: firstParam(page), size: firstParam(size), year: firstParam(year), winner: firstParam(winner) }),
  );

  if (!result.ok) return <LoadFailure rows={6} instant texts={{ loading: texts.loading, loadError }} />;
  if (result.data.status === "invalid") {
    return (
      <>
        <ResultAnnouncement text={texts.invalid} />
        <PanelMessage>{texts.invalid}</PanelMessage>
      </>
    );
  }

  const { content, totalElements, totalPages, number, size: pageSize } = result.data.page;
  if (content.length === 0) {
    return (
      <>
        <ResultAnnouncement text={texts.empty} />
        <PanelMessage>{texts.empty}</PanelMessage>
        {totalPages > 0 && <Pagination current={number + 1} total={totalPages} texts={texts.pagination} />}
      </>
    );
  }

  const summary = { from: number * pageSize + 1, to: number * pageSize + content.length, total: totalElements };

  return (
    <>
      <ResultAnnouncement text={fill(texts.pagination.summary, summary)} />
      <MoviesTable movies={content} texts={texts.table} />
      <Pagination
        current={number + 1}
        total={totalPages}
        texts={texts.pagination}
        summary={summary}
      />
    </>
  );
}
