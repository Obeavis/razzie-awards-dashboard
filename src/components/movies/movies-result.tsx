import { LoadFailure } from "@/components/dashboard/load-failure";
import { PanelMessage } from "@/components/dashboard/panel";
import { MoviesTable } from "@/components/movies/movies-table";
import { Pagination } from "@/components/movies/pagination";
import { getMoviesPage } from "@/features/movies/movies-list-data";
import type { Dictionary } from "@/i18n/dictionaries/pt";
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
  if (result.data.status === "invalid") return <PanelMessage>{texts.invalid}</PanelMessage>;

  const { content, totalElements, totalPages, number, size: pageSize } = result.data.page;
  if (content.length === 0) {
    return (
      <>
        <PanelMessage>{texts.empty}</PanelMessage>
        {totalPages > 0 && <Pagination current={number + 1} total={totalPages} texts={texts.pagination} />}
      </>
    );
  }

  return (
    <>
      <MoviesTable movies={content} texts={texts.table} />
      <Pagination
        current={number + 1}
        total={totalPages}
        texts={texts.pagination}
        summary={{ from: number * pageSize + 1, to: number * pageSize + content.length, total: totalElements }}
      />
    </>
  );
}
