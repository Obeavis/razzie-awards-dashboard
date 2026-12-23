import type { Locale } from "@/i18n/config";
import { en } from "@/i18n/dictionaries/en";
import { pt, type Dictionary } from "@/i18n/dictionaries/pt";

const dictionaries: Record<Locale, Dictionary> = { pt, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
