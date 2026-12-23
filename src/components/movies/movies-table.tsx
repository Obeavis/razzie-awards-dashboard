import type { Movie } from "@/features/movies/schemas";
import type { Dictionary } from "@/i18n/dictionaries/pt";

type Texts = Dictionary["movies"]["table"];

function ResultBadge({ winner, texts }: { winner: boolean; texts: Texts }) {
  return winner ? (
    <span className="inline-block rounded-control bg-gold/15 px-2 py-0.5 text-sm font-semibold text-gold">
      {texts.winner}
    </span>
  ) : (
    <span className="text-sm text-foreground-muted">{texts.nominee}</span>
  );
}

export function MoviesTable({ movies, texts }: { movies: Movie[]; texts: Texts }) {
  return (
    <>
      <table className="hidden w-full border-collapse text-left tabular-nums md:table">
        <caption className="sr-only">{texts.caption}</caption>
        <thead>
          <tr className="border-b border-line text-sm text-foreground-muted">
            {[texts.id, texts.year, texts.title, texts.studios, texts.producers, texts.result].map((label) => (
              <th key={label} scope="col" className="py-2 pr-3 font-medium last:pr-0">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {movies.map(({ id, year, title, studios, producers, winner }) => (
            <tr key={id} className="border-b border-line align-top last:border-b-0">
              <td className="py-3 pr-3">{id}</td>
              <td className="py-3 pr-3">{year}</td>
              <td className="py-3 pr-3 font-medium">{title}</td>
              <td className="py-3 pr-3 text-foreground-muted">{studios.join(", ")}</td>
              <td className="py-3 pr-3 text-foreground-muted">{producers.join(", ")}</td>
              <td className="py-3">
                <ResultBadge winner={winner} texts={texts} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul aria-label={texts.caption} className="divide-y divide-line md:hidden">
        {movies.map(({ id, year, title, studios, producers, winner }) => (
          <li key={id} className="py-4">
            <div className="flex items-start justify-between gap-3">
              <p className="font-semibold">{title}</p>
              <ResultBadge winner={winner} texts={texts} />
            </div>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
              <dt className="text-foreground-muted">{texts.year}</dt>
              <dd className="tabular-nums">{year}</dd>
              <dt className="text-foreground-muted">{texts.studios}</dt>
              <dd>{studios.join(", ")}</dd>
              <dt className="text-foreground-muted">{texts.producers}</dt>
              <dd>{producers.join(", ")}</dd>
              <dt className="text-foreground-muted">{texts.id}</dt>
              <dd className="tabular-nums">{id}</dd>
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
