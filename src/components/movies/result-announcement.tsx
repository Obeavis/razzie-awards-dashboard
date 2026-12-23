"use client";

import { useEffect } from "react";

import { useMoviesNavigation } from "@/components/movies/movies-browser";

export function ResultAnnouncement({ text }: { text: string }) {
  const { announce } = useMoviesNavigation();

  useEffect(() => announce(text), [announce, text]);

  return null;
}
