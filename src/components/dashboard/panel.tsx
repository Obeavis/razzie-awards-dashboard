import type { ReactNode } from "react";

type PanelProps = {
  id: string;
  title: string;
  className?: string;
  children: ReactNode;
};

export function Panel({ id, title, className = "", children }: PanelProps) {
  const headingId = `${id}-heading`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={`scroll-mt-24 rounded-panel border border-line bg-surface p-5 sm:p-6 ${className}`}
    >
      <h2 id={headingId} className="mb-4 text-lg font-semibold tracking-tight">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function PanelSkeleton({ label, rows, instant = false }: { label: string; rows: number; instant?: boolean }) {
  return (
    <div role="status" aria-label={label} className={`space-y-3 ${instant ? "" : "animate-skeleton-in"}`}>
      <div aria-hidden="true" className="h-4 w-1/3 animate-pulse rounded-control bg-line" />
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} aria-hidden="true" className="h-6 animate-pulse rounded-control bg-line" />
      ))}
    </div>
  );
}

export function PanelMessage({ children }: { children: ReactNode }) {
  return <p className="py-2 text-foreground-muted">{children}</p>;
}
