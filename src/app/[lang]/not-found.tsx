"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { ErrorView, errorActionClassName, HomeIcon } from "@/components/layout/error-view";
import { defaultLocale, hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

const picture = { src: "/images/raspberry-404.png", width: 900, height: 600, className: "w-72 sm:w-[28rem]" };

export default function NotFound() {
  const { lang } = useParams<{ lang: string }>();
  const locale = hasLocale(lang) ? lang : defaultLocale;
  const { notFound } = getDictionary(locale);

  return (
    <ErrorView
      texts={notFound}
      picture={picture}
      action={
        <Link href={`/${locale}`} className={errorActionClassName}>
          <HomeIcon />
          {notFound.back}
        </Link>
      }
    />
  );
}
