import Link from "next/link";

import { AppNav } from "@/components/layout/app-nav";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { RaspberryMark } from "@/components/layout/raspberry-mark";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/pt";

type SiteHeaderProps = {
  lang: Locale;
  dictionary: Dictionary;
};

export function SiteHeader({ lang, dictionary }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-10 px-4 sm:px-6 lg:px-10">
        <Link href={`/${lang}`} className="flex h-16 items-center gap-2.5 rounded-control">
          <RaspberryMark className="size-8 text-raspberry" />
          <span className="text-2xl font-extrabold tracking-tight">RAZZIES</span>
        </Link>
        <div className="order-last w-full md:order-none md:w-auto md:flex-1">
          <AppNav
            lang={lang}
            labels={{
              nav: dictionary.nav.label,
              dashboard: dictionary.nav.dashboard,
              movies: dictionary.nav.movies,
            }}
          />
        </div>
        <div className="ml-auto md:ml-0">
          <LanguageSwitcher lang={lang} label={dictionary.language.label} />
        </div>
      </div>
    </header>
  );
}
