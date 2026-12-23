"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FocusEvent } from "react";

import { localeNames, locales, type Locale } from "@/i18n/config";

type LanguageSwitcherProps = {
  lang: Locale;
  label: string;
};

const flags: Record<Locale, string> = { pt: "/flags/br.svg", en: "/flags/us.svg" };

function Flag({ locale }: { locale: Locale }) {
  return (
    <Image
      src={flags[locale]}
      alt=""
      width={24}
      height={18}
      className="h-[18px] w-6 rounded-[3px] ring-1 ring-white/15"
    />
  );
}

export function LanguageSwitcher({ lang, label }: LanguageSwitcherProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;

    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const closeWhenFocusLeaves = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  };

  const hrefFor = (target: Locale) =>
    pathname.replace(new RegExp(`^/${lang}(?=/|$)`), `/${target}`);

  return (
    <div ref={rootRef} onBlur={closeWhenFocusLeaves} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`${label}: ${localeNames[lang]}`}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
        className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-control px-3 text-sm transition-colors hover:bg-surface"
      >
        <Flag locale={lang} />
        <span className="hidden sm:inline">{localeNames[lang]}</span>
      </button>

      {open && (
        <ul
          id={listId}
          className="absolute right-0 top-full z-40 mt-2 min-w-44 rounded-panel border border-line bg-surface p-1"
        >
          {locales.map((locale) => (
            <li key={locale}>
              <Link
                href={hrefFor(locale)}
                lang={locale}
                hrefLang={locale}
                aria-current={locale === lang ? "true" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  setOpen(false);
                  router.push(`${hrefFor(locale)}${window.location.search}`);
                }}
                className="flex min-h-11 items-center gap-3 rounded-control px-3 text-sm transition-colors hover:bg-line aria-[current=true]:font-semibold"
              >
                <Flag locale={locale} />
                <span className="flex-1">{localeNames[locale]}</span>
                {locale === lang && (
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 text-primary">
                    <path
                      d="m3 8.5 3.2 3.2L13 4.8"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
