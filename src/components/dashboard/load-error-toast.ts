import type { MouseEvent } from "react";
import { toast } from "sonner";

let attempt = 0;
let closed = false;

const currentId = () => (attempt === 0 ? "load-error" : `load-error-${attempt}`);

type LoadErrorToast = {
  message: string;
  retryLabel: string;
  onRetry: (event: MouseEvent<HTMLButtonElement>) => void;
};

export function showLoadError({ message, retryLabel, onRetry }: LoadErrorToast) {
  if (closed) {
    attempt += 1;
    closed = false;
  }
  toast.error(message, {
    id: currentId(),
    duration: Infinity,
    action: {
      label: retryLabel,
      onClick: (event) => {
        closed = true;
        onRetry(event);
      },
    },
  });
}

let failures = 0;

export function trackLoadFailure() {
  failures += 1;
  return () => {
    failures -= 1;
    setTimeout(() => {
      if (failures === 0) toast.dismiss(currentId());
    }, 0);
  };
}
