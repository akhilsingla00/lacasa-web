import type { Metadata } from "next";
import Image from "next/image";
import { getSettings } from "@/lib/cms/queries";
import { SCENES } from "@/lib/scenes";
import { PageHero } from "@/components/PageHero";
import { CtaBand } from "@/components/CtaBand";
import { Reveal } from "@/components/Reveal";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "About LACASA",
  description: "LACASA is an Indian home automation brand designing premium smart locks, touch panels and smart home solutions.",
  alternates: { canonical: "/about" },
};

const VALUES = [
  { title: "Security", text: "Locks and cameras engineered to keep your family safe, with every alert on your phone." },
  { title: "Comfort", text: "Lighting, curtains and climate that respond to you, by touch, app or voice." },
  { title: "Convenience", text: "No keys, no fumbling. Smart living that simply works from day one." },
];

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <>
      <PageHero
        image={SCENES.evening}
        eyebrow="About LACASA"
        title="Smart living, made beautifully simple."
        text="LACASA is a home automation company specialising in high-quality smart home solutions that enhance security, convenience and efficiency."
        crumbs={[{ name: "About", path: "/about" }]}
      />
      <section className="container-lux grid items-center gap-14 pb-24 lg:grid-cols-2">
        <Reveal>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] bg-stone">
            <Image src="/brand/about.jpg" alt="Modern home with LACASA automation" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </div>
        </Reveal>
        <div className="space-y-6 text-lg leading-relaxed text-charcoal/85">
          <p>
            Our technology lets you control lighting, security and entertainment effortlessly. Our expert team designs customised solutions for your home&apos;s unique needs, whether you start with a single smart lock or opt for advanced security and energy management.
          </p>
          <p>Our solutions are scalable and grow with you. And because we believe smart living should be accessible, we offer competitive pricing without compromising on quality.</p>
          <p>Our mission is simple: to deliver unmatched security, comfort and convenience to every home we touch.</p>
          {s.legalName ? <p className="text-sm text-smoke">LACASA® is a registered brand and a product of {s.legalName}.</p> : null}
        </div>
      </section>
      <section className="bg-ink text-stone">
        <div className="container-lux grid gap-px py-24 md:grid-cols-3">
          {VALUES.map((v, i) => (
            <Reveal key={v.title} delay={i * 0.08}>
              <div className="p-8">
                <span className="text-[40px] font-semibold tracking-[-0.03em] text-white">{v.title}</span>
                <p className="mt-6 max-w-xs leading-relaxed text-stone/70">{v.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
      <CtaBand settings={s} />
    </>
  );
}
