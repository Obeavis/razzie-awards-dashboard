import type { Dictionary } from "@/i18n/dictionaries/pt";

export const en: Dictionary = {
  meta: {
    description: "Nominees and winners of the Golden Raspberry Awards Worst Picture category.",
    dashboard: {
      title: "Dashboard",
      description:
        "Golden Raspberry Awards Worst Picture statistics: years with multiple winners, top studios and intervals between wins.",
    },
    movies: {
      title: "Movies",
      description: "Nominees and winners of Worst Picture, filterable by year and by winner.",
    },
  },
  skipToContent: "Skip to content",
  nav: { label: "Main", dashboard: "Dashboard", movies: "Movies" },
  dashboard: {
    hero: {
      eyebrow: "Golden Raspberry Awards",
      title: "Own Your Bad",
      subtitle: "Worst Movie Awards Since 1981",
    },
    loading: "Loading panel",
    loadError: { toast: "We could not load the data right now.", retry: "Try again" },
    years: { title: "Years with multiple winners", year: "Year", winners: "Winners" },
    studios: { title: "Top 3 studios with most wins", studio: "Studio", wins: "Wins" },
    intervals: {
      title: "Producers with the longest and shortest interval between wins",
      longest: "Longest interval",
      shortest: "Shortest interval",
      years: { one: "{count} year", other: "{count} years" },
      span: "from {previous} to {following}",
    },
    winners: {
      title: "Winners by year",
      label: "Year",
      placeholder: "E.g. 1986",
      submit: "Search",
      hint: "Enter a year to see its winners.",
      invalid: "Enter a 4-digit year, like 1986.",
      empty: "No winners in {year}.",
      id: "Id",
      year: "Year",
      movie: "Movie",
    },
  },
  error: {
    badge: "Error 500",
    title: "Something went wrong.",
    description: "We could not load the data right now. Please try again in a moment.",
    retry: "Try again",
    image: "A sad raspberry sitting with its hands on its face",
  },
  footer: { disclaimer: "Independent project, not affiliated with the Razzie Awards®." },
  language: { label: "Language" },
};
