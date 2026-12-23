"use client";

import { useParams } from "next/navigation";

import { ErrorView, errorActionClassName, RetryIcon } from "@/components/layout/error-view";
import { defaultLocale, hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { lang } = useParams<{ lang: string }>();
  const { error } = getDictionary(hasLocale(lang) ? lang : defaultLocale);

  return (
    <div role="alert">
      <ErrorView
        texts={error}
        action={
          <button type="button" onClick={reset} className={errorActionClassName}>
            <RetryIcon />
            {error.retry}
          </button>
        }
      />
    </div>
  );
}
