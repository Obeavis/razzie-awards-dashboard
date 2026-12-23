"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";

import { LoadFailure } from "@/components/dashboard/load-failure";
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
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  const [offline, setOffline] = useState(false);
  const resubmit = useCallback(() => formRef.current?.requestSubmit(), []);

  useEffect(() => {
    const restore = () => setOffline(false);
    window.addEventListener("online", restore);
    return () => window.removeEventListener("online", restore);
  }, []);

  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!navigator.onLine) {
      setOffline(true);
      return;
    }
    setOffline(false);
    const year = String(new FormData(event.currentTarget).get("year") ?? "");
    startTransition(() => router.push(`${action}?${new URLSearchParams({ year })}`, { scroll: false }));
  };

  return (
    <>
      <form ref={formRef} action={action} onSubmit={search} className="mb-4 flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <label htmlFor="winners-year" className="mb-1 block text-sm text-fg-muted">
            {texts.label}
          </label>
          <input
            id="winners-year"
            name="year"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            placeholder={texts.placeholder}
            className="h-11 w-full rounded-control border border-field bg-canvas px-3 placeholder:text-fg-muted"
          />
        </div>
        <SubmitButton pending={pending}>{texts.submit}</SubmitButton>
      </form>
      {offline ? (
        <LoadFailure rows={2} texts={texts} onRetry={resubmit} />
      ) : pending ? (
        <PanelSkeleton label={texts.loading} rows={2} />
      ) : (
        children
      )}
    </>
  );
}
