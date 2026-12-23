import { htmlLang, type Locale } from "@/i18n/config";

export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key]));
}

export function plural(lang: Locale, count: number, forms: { one: string; other: string }) {
  const form = new Intl.PluralRules(htmlLang[lang]).select(count) === "one" ? forms.one : forms.other;
  return fill(form, { count });
}
