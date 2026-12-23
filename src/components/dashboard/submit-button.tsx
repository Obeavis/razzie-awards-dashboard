import type { ReactNode } from "react";

type SubmitButtonProps = {
  pending: boolean;
  children: ReactNode;
};

export function SubmitButton({ pending, children }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="relative h-11 cursor-pointer overflow-hidden rounded-control bg-primary px-5 font-semibold text-canvas transition-[transform,opacity] duration-150 ease-out hover:opacity-90 active:scale-[0.97] disabled:cursor-progress disabled:opacity-90"
    >
      <span className="relative">{children}</span>
      {pending && (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-1/2 animate-button-sweep bg-gradient-to-r from-transparent via-white/45 to-transparent"
        />
      )}
    </button>
  );
}
