"use client";

import { useRouter } from "next/navigation";
import { useTransition, type SubmitEvent, type ReactNode } from "react";

import { PanelSkeleton } from "@/components/dashboard/panel";
import { SubmitButton } from "@/components/dashboard/submit-button";

type WinnersSearchProps = {
  action: string;
  texts: {
    label: string;
    placeholder: string;
    submit: string;
    loading: string;
    loadError: { toast: string; retry: string };
  };
  children: ReactNode;
};

export function WinnersSearch({ action, texts, children }: WinnersSearchProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const search = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const year = String(new FormData(event.currentTarget).get("year") ?? "");
    startTransition(() => router.push(`${action}?${new URLSearchParams({ year })}`, { scroll: false }));
  };

  return (
    <>
      <form action={action} onSubmit={search} className="mb-4 flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <label htmlFor="winners-year" className="mb-1 block text-sm text-foreground-muted">
            {texts.label}
          </label>
          <input
            id="winners-year"
            name="year"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            placeholder={texts.placeholder}
            className="h-11 w-full rounded-control border border-field bg-canvas px-3 placeholder:text-foreground-muted"
          />
        </div>
        <SubmitButton pending={pending}>{texts.submit}</SubmitButton>
      </form>
      {pending ? (
        <PanelSkeleton label={texts.loading} rows={2} />
      ) : (
        children
      )}
    </>
  );
}
