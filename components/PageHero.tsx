import { RevealWords } from "./Reveal";
import { Breadcrumbs } from "./Breadcrumbs";

export function PageHero({ eyebrow, title, text, crumbs, children }: { eyebrow?: string; title: string; text?: string | null; crumbs?: { name: string; path: string }[]; children?: React.ReactNode }) {
  return (
    <section className="container-lux pb-14 pt-8 lg:pb-20 lg:pt-12">
      {crumbs ? <Breadcrumbs items={crumbs} /> : null}
      {eyebrow ? <p className="eyebrow mt-10">{eyebrow}</p> : null}
      <RevealWords as="h1" text={title} className="display mt-4 max-w-4xl text-5xl sm:text-6xl lg:text-[80px]" />
      {text ? <p className="mt-6 max-w-2xl text-lg leading-relaxed text-smoke">{text}</p> : null}
      {children}
    </section>
  );
}
