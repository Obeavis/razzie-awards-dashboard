type PageHeroProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
};

export function PageHero({ eyebrow, title, subtitle }: PageHeroProps) {
  return (
    <div className="pb-8 pt-2 sm:pb-10">
      <p className="text-sm font-semibold uppercase tracking-widest text-primary">{eyebrow}</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-6xl">{title}</h1>
      <p className="mt-3 max-w-xl text-lg text-foreground-muted">{subtitle}</p>
    </div>
  );
}
