"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useTransition } from "react";

import { showLoadError, trackLoadFailure } from "@/components/dashboard/load-error-toast";
import { PanelSkeleton } from "@/components/dashboard/panel";

type LoadFailureProps = {
  rows: number;
  texts: { loading: string; loadError: { toast: string; retry: string } };
  onRetry?: () => void;
};

export function LoadFailure({ rows, texts, onRetry }: LoadFailureProps) {
  const router = useRouter();
  const [refreshing, startTransition] = useTransition();
  const wasRefreshing = useRef(false);

  const show = useCallback(() => {
    showLoadError({
      message: texts.loadError.toast,
      retryLabel: texts.loadError.retry,
      onRetry: (event) => {
        if (!navigator.onLine) {
          event.preventDefault();
          return;
        }
        if (onRetry) onRetry();
        else startTransition(() => router.refresh());
      },
    });
  }, [texts.loadError.toast, texts.loadError.retry, onRetry, router]);

  useEffect(trackLoadFailure, []);

  useEffect(() => {
    show();
  }, [show]);

  useEffect(() => {
    if (refreshing) {
      wasRefreshing.current = true;
    } else if (wasRefreshing.current) {
      wasRefreshing.current = false;
      show();
    }
  }, [refreshing, show]);

  return <PanelSkeleton label={texts.loading} rows={rows} />;
}
