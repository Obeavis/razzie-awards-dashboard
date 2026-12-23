import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MoviesTable } from "@/components/movies/movies-table";
import { getDictionary } from "@/i18n/get-dictionary";

const { table } = getDictionary("pt").movies;
const movies = [
  { id: 36, year: 1986, title: "Howard the Duck", studios: ["Universal Pictures"], producers: ["Gloria Katz", "Willard Huyck"], winner: true },
  { id: 38, year: 1986, title: "Ishtar", studios: ["Columbia Pictures"], producers: ["Warren Beatty"], winner: false },
];

describe("MoviesTable", () => {
  it("lists each movie in a table with its studios and producers", () => {
    render(<MoviesTable movies={movies} texts={table} />);

    const row = screen.getByRole("row", { name: /Howard the Duck/ });
    expect(row).toHaveTextContent("Universal Pictures");
    expect(row).toHaveTextContent("Gloria Katz, Willard Huyck");
  });

  it("says in text whether each movie won or was only nominated", () => {
    render(<MoviesTable movies={movies} texts={table} />);

    expect(screen.getAllByText(table.winner)).toHaveLength(2);
    expect(screen.getAllByText(table.nominee)).toHaveLength(2);
  });

  it("also renders the stacked list used on small screens", () => {
    render(<MoviesTable movies={movies} texts={table} />);

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });
});
