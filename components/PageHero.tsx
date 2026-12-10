import { Breadcrumbs } from "./Breadcrumbs";

export function PageHero({
  eyebrow,
  title,
  text,
  crumbs,
  children,
}: {
  eyebrow?: string;
  title: string;
  text?: string | null;
  crumbs?: { name: string; path: string }[];
  children?: React.ReactNode;
}) {
  void eyebrow;
  const sub = text;
  return (
    <section className="container-lux pb-10 pt-6 lg:pb-14">
      {crumbs ? <Breadcrumbs items={crumbs} /> : null}
      <h1 className="mt-10 max-w-4xl text-[44px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[64px] lg:text-[80px]">{title}</h1>
      {sub ? <p className="subhead mt-4 max-w-[46ch]">{sub}</p> : null}
      {children}
    </section>
  );
}
