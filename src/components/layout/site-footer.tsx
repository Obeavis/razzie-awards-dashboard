import { RaspberryMark } from "@/components/layout/raspberry-mark";

export function SiteFooter({ disclaimer }: { disclaimer: string }) {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-2 px-4 py-6 text-center text-sm text-foreground-muted sm:px-6 lg:px-10">
        <span className="flex items-center gap-2 font-extrabold tracking-tight text-foreground">
          <RaspberryMark className="size-5 text-raspberry" />
          RAZZIES
        </span>
        <span aria-hidden="true" className="hidden sm:inline">·</span>
        <p>{disclaimer}</p>
      </div>
    </footer>
  );
}
