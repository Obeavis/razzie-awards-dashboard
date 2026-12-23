"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { Locale } from "@/i18n/config";

type AppNavProps = {
  lang: Locale;
  labels: { nav: string; dashboard: string; movies: string };
};

export function AppNav({ lang, labels }: AppNavProps) {
  const pathname = usePathname();
  const items = [
    { href: `/${lang}`, label: labels.dashboard, active: pathname === `/${lang}` },
    { href: `/${lang}/movies`, label: labels.movies, active: pathname.startsWith(`/${lang}/movies`) },
  ];

  return (
    <nav aria-label={labels.nav}>
      <ul className="flex md:gap-8">
        {items.map(({ href, label, active }) => (
          <li key={href} className="flex-1 md:flex-none">
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className="flex h-12 items-center justify-center border-b-2 border-transparent px-2 text-base text-foreground-muted transition-colors hover:text-foreground aria-[current=page]:border-primary aria-[current=page]:font-semibold aria-[current=page]:text-foreground md:h-16"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
