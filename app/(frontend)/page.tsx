import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Mic, ShieldCheck, Truck } from "lucide-react";
import type { Product } from "@/payload-types";
import { getCategories, getHome, getProducts, getReviews, getSettings, getSolutions, productPath } from "@/lib/cms/queries";
import { mediaAlt, mediaUrl } from "@/lib/media";
import { ProductCard } from "@/components/ProductCard";
import { Reveal, RevealWords } from "@/components/Reveal";
import { SectionHead } from "@/components/SectionHead";
import { Spotlight } from "@/components/home/Spotlight";
import { EliteGlow } from "@/components/home/EliteGlow";
import { CtaBand } from "@/components/CtaBand";
import { Stars } from "@/components/Stars";

export const revalidate = 300;

const SCENES = [
  { time: "6:30 am", title: "Good morning", text: "Curtains glide open with the sunrise and the lights warm up gently." },
  { time: "7:40 pm", title: "Welcome home", text: "The door recognises you, the hallway lights come on and the AC is already cool." },
  { time: "9:15 pm", title: "Movie night", text: "One touch on the Elite panel dims the lights and draws the curtains." },
  { time: "Away", title: "Peace of mind", text: "Doors locked, a visitor at the gate on video, and every alert on your phone." },
];

export default async function HomePage() {
  const [home, settings, categories, products, solutions, reviews] = await Promise.all([getHome(), getSettings(), getCategories(), getProducts(), getSolutions(), getReviews()]);

  const featuredRel = (home.featuredProducts ?? []).filter((p): p is Product => typeof p === "object" && p._status === "published");
  const featured = featuredRel.length ? featuredRel : products.filter((p) => p.featured);
  const spotlight = (typeof home.spotlight === "object" && home.spotlight) || products.find((p) => p.model === "LC820") || null;
  const elite = products.find((p) => p.slug === "elite-series-touch-panel");
  const heroImg = mediaUrl(home.heroImage, "original");

  return (
    <>
      {/* Hero */}
      <section className="container-lux pt-2">
        <div className="relative isolate min-h-[78vh] overflow-hidden rounded-[2rem] bg-ink text-stone">
          {heroImg ? (
            <Image src={heroImg} alt={mediaAlt(home.heroImage, "Modern home with LACASA automation")} fill preload fetchPriority="high" quality={70} sizes="(min-width:1360px) 1320px, 100vw" className="-z-10 object-cover opacity-80" />
          ) : null}
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/45 to-ink/10" />
          <div className="flex min-h-[78vh] flex-col justify-end p-6 sm:p-10 lg:p-16">
            <Reveal>
              <p className="eyebrow !text-bronze-light">{home.heroEyebrow}</p>
            </Reveal>
            <RevealWords as="h1" text={home.heroTitle || "Quiet luxury for the intelligent home."} className="display mt-5 max-w-4xl text-[44px] sm:text-6xl lg:text-[88px]" />
            <Reveal delay={0.3}>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-stone/80 sm:text-lg">{home.heroText}</p>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link href="/products" className="btn-light">
                  Explore products <ArrowRight className="size-4" strokeWidth={1.5} />
                </Link>
                <Link href="/quote" className="btn-outline-light">
                  Get a quote
                </Link>
                {settings.googleRating ? (
                  <span className="ml-1 inline-flex items-center gap-2 text-sm text-stone/80">
                    <Stars rating={settings.googleRating} />
                    {settings.googleRating.toFixed(1)} on Google{settings.googleReviewCount ? ` · ${settings.googleReviewCount} reviews` : ""}
                  </span>
                ) : null}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-lux py-24 lg:py-32">
        <SectionHead eyebrow="The collection" title="Everything your home needs to feel intelligent." href="/products" linkText="View all products" />
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c, i) => {
            const img = mediaUrl(c.image, "card");
            const big = i === 0;
            return (
              <Reveal key={c.id} delay={(i % 4) * 0.06} className={big ? "sm:col-span-2 lg:row-span-2" : ""}>
                <Link href={`/products/${c.slug}`} className={`group on-stone relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] bg-stone p-6 transition hover:bg-sand ${big ? "min-h-[420px] lg:min-h-[560px]" : "min-h-[260px]"}`}>
                  <div className="relative z-10 flex items-start justify-between gap-4">
                    <div>
                      <h3 className={big ? "display text-4xl" : "text-base font-medium"}>{c.name}</h3>
                      {c.tagline ? <p className={`mt-2 max-w-xs text-smoke ${big ? "text-base" : "text-sm"}`}>{c.tagline}</p> : null}
                    </div>
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white ring-1 ring-line transition group-hover:bg-ink group-hover:text-stone">
                      <ArrowRight className="size-4" strokeWidth={1.5} />
                    </span>
                  </div>
                  {img ? (
                    <div className="relative mt-4 flex-1">
                      <Image src={img} alt={mediaAlt(c.image, c.name)} fill sizes={big ? "50vw" : "25vw"} className="product-shot object-contain transition-transform duration-[1.2s] ease-[var(--ease-lux)] group-hover:scale-105" />
                    </div>
                  ) : null}
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Flagship spotlight */}
      {spotlight ? (
        <Spotlight
          title={home.spotlightTitle || spotlight.name}
          text={home.spotlightText || spotlight.summary || ""}
          name={spotlight.name}
          model={spotlight.model}
          href={productPath(spotlight, categories)}
          image={mediaUrl(spotlight.images?.[0]?.image, "large")}
          methods={spotlight.unlockMethods ?? []}
          highlights={(spotlight.highlights ?? []).map((h) => h.text)}
        />
      ) : null}

      {/* Elite Series */}
      {elite ? (
        <section className="bg-sand">
          <div className="container-lux grid items-center gap-14 py-24 lg:grid-cols-[1.1fr_1fr] lg:py-32">
            <Reveal>
              <EliteGlow image={mediaUrl(elite.images?.[0]?.image, "large")} />
            </Reveal>
            <div>
              <p className="eyebrow">Elite Series touch panels</p>
              <RevealWords text="Glass, aluminium and light. Nothing else." className="display mt-5 text-5xl lg:text-6xl" />
              <p className="mt-6 max-w-lg leading-relaxed text-charcoal/80">{elite.summary}</p>
              <ul className="mt-8 space-y-3 text-sm text-charcoal/80">
                {(elite.highlights ?? []).map((h) => (
                  <li key={h.id} className="flex gap-3">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-bronze" />
                    {h.text}
                  </li>
                ))}
              </ul>
              <div className="mt-10 flex flex-wrap gap-3">
                <Link href={productPath(elite, categories)} className="btn-dark">
                  Explore Elite Series <ArrowRight className="size-4" strokeWidth={1.5} />
                </Link>
                <Link href="/products/touch-panels" className="btn-outline">
                  All touch panels
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Featured products */}
      {featured.length ? (
        <section className="container-lux py-24 lg:py-32">
          <SectionHead eyebrow="Signature collection" title="Designed to be touched every day." href="/products" linkText="Shop the range" />
          <div className="mt-14 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {featured.slice(0, 8).map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 0.07}>
                <ProductCard product={p} settings={settings} categories={categories} />
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {/* Scenes */}
      <section className="bg-ink text-stone">
        <div className="container-lux py-24 lg:py-32">
          <SectionHead dark eyebrow="Smart living, one touch" title="Your day, quietly taken care of." text="Locks, panels, curtains and sensors work together through one app, your voice, or a single touch on the wall." />
          <div className="mt-14 grid gap-px overflow-hidden rounded-[var(--radius-card)] bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {SCENES.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.08} className="h-full">
                <div className="flex h-full flex-col bg-ink p-8">
                  <span className="font-display text-xl italic text-bronze-light">{s.time}</span>
                  <h3 className="mt-10 text-lg font-medium">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-stone/65">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-stone/60">
            <span className="inline-flex items-center gap-2"><Mic className="size-4" strokeWidth={1.4} /> Works with Alexa & Google Assistant</span>
            <span>Wi-Fi app control from anywhere</span>
            <span>Scenes & schedules</span>
          </div>
        </div>
      </section>

      {/* Solutions */}
      {solutions.length ? (
        <section className="container-lux py-24 lg:py-32">
          <SectionHead eyebrow="Who we work with" title="Made for homes. Ready for projects." />
          <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {solutions.map((s, i) => {
              const img = mediaUrl(s.image, "card");
              return (
                <Reveal key={s.id} delay={i * 0.07}>
                  <Link href={`/solutions/${s.slug}`} className="group relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-[var(--radius-card)] bg-graphite p-6 text-stone">
                    {img ? <Image src={img} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="-z-0 object-cover opacity-55 transition duration-[1.2s] ease-[var(--ease-lux)] group-hover:scale-105 group-hover:opacity-40" /> : null}
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" />
                    <div className="relative">
                      <p className="eyebrow !text-bronze-light">{s.menuLabel}</p>
                      <h3 className="display mt-3 text-3xl">{s.headline}</h3>
                      <span className="mt-5 inline-flex items-center gap-2 text-sm text-stone/80">
                        Explore <ArrowRight className="size-4 transition group-hover:translate-x-1" strokeWidth={1.5} />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Trust */}
      <section className="border-y border-line bg-stone">
        <div className="container-lux grid grid-cols-2 gap-8 py-12 lg:grid-cols-4">
          {[
            { icon: BadgeCheck, title: "LACASA®", text: "A registered Indian brand" },
            { icon: ShieldCheck, title: `${settings.googleRating?.toFixed(1) ?? "5.0"} on Google`, text: `${settings.googleReviewCount ?? ""} verified reviews` },
            { icon: Truck, title: "India-wide", text: "Delivery & installation support" },
            { icon: Mic, title: "Voice ready", text: "Alexa & Google Assistant" },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-4">
              <Icon className="mt-0.5 size-6 shrink-0 text-bronze" strokeWidth={1.3} />
              <div>
                <p className="text-sm font-medium">{title}</p>
                <p className="mt-1 text-sm text-smoke">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews (only real ones ticked in the admin) */}
      {reviews.length ? (
        <section className="container-lux py-24 lg:py-32">
          <SectionHead eyebrow="Reviews" title="In their words." href={settings.googleReviewsUrl ?? undefined} linkText="All Google reviews" />
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {reviews.slice(0, 6).map((r) => (
              <figure key={r.id} className="card-lux flex flex-col p-8">
                <Stars rating={r.rating ?? 5} />
                <blockquote className="mt-5 flex-1 font-display text-2xl leading-snug">“{r.text}”</blockquote>
                <figcaption className="mt-6 text-sm">
                  <span className="font-medium">{r.author}</span>
                  {r.detail ? <span className="text-smoke"> · {r.detail}</span> : null}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      <CtaBand settings={settings} />
    </>
  );
}
