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
      <h1 className="display mt-10 max-w-[16ch] text-[44px] sm:text-[64px] lg:text-[76px]">{title}</h1>
      {sub ? <p className="subhead mt-5 max-w-[50ch]">{sub}</p> : null}
      {children}
    </section>
  );
}
