"use client";

import { useEffect, type ReactNode } from "react";

import { useMoviesNavigation } from "@/components/movies/movies-browser";
import { pageWindow } from "@/features/movies/pagination";
import { fill } from "@/i18n/format";

type PaginationProps = {
  current: number;
  total: number;
  texts: { label: string; previous: string; next: string; page: string; summary: string };
  summary?: { from: number; to: number; total: number };
};

const itemClassName =
  "flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-control px-3 text-sm tabular-nums sm:h-8 sm:min-w-8 transition-colors disabled:cursor-not-allowed";
const stepClassName = `${itemClassName} gap-2 border border-field px-3 font-medium text-foreground hover:bg-surface disabled:border-line disabled:text-foreground-muted/50 disabled:hover:bg-transparent`;
const idleClassName = `${itemClassName} text-foreground-muted hover:bg-surface hover:text-foreground`;

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
      <path
        d={direction === "left" ? "M10 3 5 8l5 5" : "m6 3 5 5-5 5"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Pagination({ current, total, texts, summary }: PaginationProps) {
  const { go, scrollIfRequested } = useMoviesNavigation();

  useEffect(scrollIfRequested, [scrollIfRequested]);

  const pageButton = (page: number, label: ReactNode, className: string, props: { current?: boolean; text?: string } = {}) => (
    <button
      type="button"
      disabled={page < 1 || page > total || props.current}
      aria-current={props.current ? "page" : undefined}
      aria-label={props.text}
      onClick={() => go({ page: page === 1 ? "" : String(page) }, true)}
      className={className}
    >
      {label}
    </button>
  );

  return (
    <nav aria-label={texts.label} className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      {summary && <p className="text-sm text-foreground-muted">{fill(texts.summary, summary)}</p>}
      <ul className="flex flex-wrap items-center gap-1">
        <li className="mr-2">{pageButton(Math.min(current - 1, total), <><Chevron direction="left" />{texts.previous}</>, stepClassName)}</li>
        {pageWindow(current, total).map((item, index) => (
          <li key={item === "gap" ? `gap-${index}` : item} className="hidden sm:block">
            {item === "gap" ? (
              <span aria-hidden="true" className={`${itemClassName} text-foreground-muted`}>
                …
              </span>
            ) : (
              pageButton(
                item,
                item,
                item === current ? `${itemClassName} bg-primary font-semibold text-canvas` : idleClassName,
                { current: item === current, text: fill(texts.page, { page: item }) },
              )
            )}
          </li>
        ))}
        <li className="sm:hidden">
          <span className={`${itemClassName} text-foreground`}>
            {current} / {total}
          </span>
        </li>
        <li className="ml-2">{pageButton(current + 1, <>{texts.next}<Chevron direction="right" /></>, stepClassName)}</li>
      </ul>
    </nav>
  );
}
