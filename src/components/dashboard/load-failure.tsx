"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useTransition } from "react";

import { showLoadError, trackLoadFailure } from "@/components/dashboard/load-error-toast";
import { PanelSkeleton } from "@/components/dashboard/panel";

type LoadFailureProps = {
  rows: number;
  instant?: boolean;
  texts: { loading: string; loadError: { toast: string; retry: string } };
};

export function LoadFailure({ rows, instant, texts }: LoadFailureProps) {
  const router = useRouter();
  const [refreshing, startTransition] = useTransition();
  const wasRefreshing = useRef(false);

  const show = useCallback(() => {
    showLoadError({
      message: texts.loadError.toast,
      retryLabel: texts.loadError.retry,
      onRetry: () => startTransition(() => router.refresh()),
    });
  }, [texts.loadError.toast, texts.loadError.retry, router]);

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

  return <PanelSkeleton label={texts.loading} rows={rows} instant={instant} />;
}
