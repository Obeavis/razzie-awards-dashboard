"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  use,
  useCallback,
  useContext,
  useMemo,
  useState,
  useRef,
  useTransition,
  type SubmitEvent,
  type ReactNode,
} from "react";

import { PanelSkeleton } from "@/components/dashboard/panel";
import { SubmitButton } from "@/components/dashboard/submit-button";
import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/features/movies/domain";
import { firstParam, type SearchParams } from "@/lib/search-params";

type Navigation = {
  go: (changes: Record<string, string>, fromPagination?: boolean) => void;
  scrollIfRequested: () => void;
  announce: (text: string) => void;
};

const NavigationContext = createContext<Navigation | null>(null);

export function useMoviesNavigation() {
  const navigation = useContext(NavigationContext);
  if (!navigation) throw new Error("useMoviesNavigation must be used inside MoviesBrowser");
  return navigation;
}

type MoviesBrowserProps = {
  action: string;
  searchParams: Promise<SearchParams>;
  texts: {
    loading: string;
    loadError: { toast: string; retry: string };
    filters: {
      year: string;
      yearPlaceholder: string;
      winner: string;
      winnerAll: string;
      winnerYes: string;
      winnerNo: string;
      size: string;
      submit: string;
    };
  };
  children: ReactNode;
};

const RESULT_ROWS = 6;

const paramText = (value: string | string[] | undefined) => firstParam(value) ?? "";

const fieldClassName = "h-11 w-full rounded-control border border-field bg-canvas px-3";

export function MoviesBrowser({ action, searchParams, texts, children }: MoviesBrowserProps) {
  const router = useRouter();
  const current = use(searchParams);
  const regionRef = useRef<HTMLDivElement>(null);
  const scrollRequested = useRef(false);
  const [filtering, startFiltering] = useTransition();
  const [paging, startPaging] = useTransition();

  const hrefFor = useCallback(
    (changes: Record<string, string>) => {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries({ ...current, ...changes })) {
        const text = paramText(value);
        if (text) params.set(key, text);
      }
      const query = params.toString();
      return query ? `${action}?${query}` : action;
    },
    [action, current],
  );

  const go = useCallback(
    (changes: Record<string, string>, fromPagination = false) => {
      scrollRequested.current = fromPagination;
      const start = fromPagination ? startPaging : startFiltering;
      start(() => router.push(hrefFor(changes), { scroll: false }));
    },
    [hrefFor, router],
  );

  const scrollIfRequested = useCallback(() => {
    if (!scrollRequested.current) return;
    scrollRequested.current = false;
    regionRef.current?.scrollIntoView({ block: "start" });
  }, []);

  const filter = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const size = String(data.get("size") ?? "");
    go({
      year: String(data.get("year") ?? "").trim(),
      winner: String(data.get("winner") ?? ""),
      size: size === String(DEFAULT_PAGE_SIZE) ? "" : size,
      page: "",
    });
  };

  const [announcement, announce] = useState("");
  const navigation = useMemo(() => ({ go, scrollIfRequested, announce }), [go, scrollIfRequested]);
  const { filters } = texts;
  const fieldsKey = [current.year, current.winner, current.size].map(paramText).join("|");

  return (
    <NavigationContext value={navigation}>
      <form onSubmit={filter} action={action} className="mb-6 grid grid-cols-2 items-end gap-3 lg:grid-cols-[1fr_1fr_1fr_auto]">
        <div key={`year-${fieldsKey}`} className="col-span-2 min-w-0 lg:col-span-1">
          <label htmlFor="movies-year" className="mb-1 block text-sm text-foreground-muted">
            {filters.year}
          </label>
          <input
            id="movies-year"
            name="year"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            defaultValue={paramText(current.year)}
            placeholder={filters.yearPlaceholder}
            className={`${fieldClassName} placeholder:text-foreground-muted`}
          />
        </div>
        <div key={`winner-${fieldsKey}`} className="min-w-0">
          <label htmlFor="movies-winner" className="mb-1 block text-sm text-foreground-muted">
            {filters.winner}
          </label>
          <select id="movies-winner" name="winner" defaultValue={paramText(current.winner)} className={fieldClassName}>
            <option value="">{filters.winnerAll}</option>
            <option value="true">{filters.winnerYes}</option>
            <option value="false">{filters.winnerNo}</option>
          </select>
        </div>
        <div key={`size-${fieldsKey}`} className="min-w-0">
          <label htmlFor="movies-size" className="mb-1 block text-sm text-foreground-muted">
            {filters.size}
          </label>
          <select
            id="movies-size"
            name="size"
            defaultValue={paramText(current.size) || String(DEFAULT_PAGE_SIZE)}
            className={fieldClassName}
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>
        <div className="col-span-2 lg:col-span-1">
          <SubmitButton pending={filtering}>{filters.submit}</SubmitButton>
        </div>
      </form>
      <p role="status" className="sr-only">
        {filtering || paging ? "" : announcement}
      </p>
      <div ref={regionRef} className="scroll-mt-24">
        {filtering || paging ? (
          <PanelSkeleton label={texts.loading} rows={RESULT_ROWS} instant />
        ) : (
          children
        )}
      </div>
    </NavigationContext>
  );
}
