import Image from "next/image";
import type { ReactNode } from "react";

export const errorActionClassName =
  "mt-8 flex h-12 cursor-pointer items-center gap-2 rounded-control bg-primary px-6 text-lg font-semibold text-canvas transition-[transform,opacity] duration-150 ease-out hover:opacity-90 active:scale-[0.97]";

export function RetryIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 12a8 8 0 1 1-2.6-5.9" />
      <path d="M20 4v5h-5" />
    </svg>
  );
}

type ErrorViewProps = {
  texts: { badge?: string; title: string; description: string; image: string };
  picture?: { src: string; width: number; height: number; className?: string };
  action: ReactNode;
};

const errorPicture = { src: "/images/raspberry-error.png", width: 445, height: 330, className: "w-56 sm:w-72" };

export function HomeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 11.5 12 4l9 7.5" />
      <path d="M5 10v10h14V10" />
      <path d="M10 20v-6h4v6" />
    </svg>
  );
}

export function ErrorView({ texts, picture = errorPicture, action }: ErrorViewProps) {
  return (
    <div className="flex flex-col items-center py-8 text-center sm:py-12">
      <Image
        src={picture.src}
        alt={texts.image}
        width={picture.width}
        height={picture.height}
        priority
        className={`h-auto ${picture.className}`}
      />
      {texts.badge && (
        <p className="mt-8 rounded-full border border-raspberry px-4 py-1 text-sm font-semibold uppercase tracking-wide text-foreground">
          {texts.badge}
        </p>
      )}
      <h1 className={`${texts.badge ? "mt-4" : "mt-8"} text-4xl font-extrabold tracking-tight sm:text-6xl`}>
        {texts.title}
      </h1>
      <p className="mt-3 max-w-xl text-lg text-foreground-muted">{texts.description}</p>
      {action}
    </div>
  );
}
