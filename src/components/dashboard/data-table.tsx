type Column = { label: string; align?: "right" };

type DataTableProps = {
  caption: string;
  columns: Column[];
  rows: Array<Array<string | number>>;
};

export function DataTable({ caption, columns, rows }: DataTableProps) {
  return (
    <table className="w-full border-collapse text-left tabular-nums">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-b border-line text-sm text-foreground-muted">
          {columns.map(({ label, align }) => (
            <th key={label} scope="col" className={`py-2 pr-3 font-medium last:pr-0 ${align === "right" ? "text-right" : ""}`}>
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index} className="border-b border-line last:border-b-0">
            {row.map((cell, column) => (
              <td
                key={column}
                className={`py-3 pr-3 last:pr-0 ${columns[column]?.align === "right" ? "text-right" : ""}`}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
