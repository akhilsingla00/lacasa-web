import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, ChevronRight, MessageCircle, Mic, Star, Truck, Users } from "lucide-react";
import type { Category, Product } from "@/payload-types";
import { getCategories, getHome, getProducts, getReviews, getSettings, getSolutions, productPath } from "@/lib/cms/queries";
import { mediaAlt, mediaUrl } from "@/lib/media";
import { whatsappUrl } from "@/lib/contact";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { SectionHead } from "@/components/SectionHead";
import { HeroShowcase } from "@/components/home/HeroShowcase";
import { CtaBand } from "@/components/CtaBand";
import { Stars } from "@/components/Stars";

export const revalidate = 300;

type TileSpec = { category: string; model?: string; tone: "stone" | "night" | "photo"; title?: string; text?: string; photo?: string };

/* The product grid under the hero. Each tile shows up only if its product or category exists in the CMS. */
const TILES: TileSpec[] = [
  { category: "smart-door-locks", model: "LC825", tone: "stone", text: "Designer finishes for doors that make an entrance." },
  { category: "glass-door-locks", model: "LC850", tone: "night", text: "Fingerprint, PIN and card access for frameless glass." },
  { category: "motorized-curtains", tone: "photo", title: "Smart Curtains", text: "They open with the sun and close at your word." },
  { category: "video-doorbells", tone: "stone", title: "Video Doorbell", text: "See and speak to every visitor, from anywhere." },
  { category: "hotel-door-locks", tone: "stone", title: "Hotel Locks", text: "RFID card locks for hotels, PGs and serviced apartments." },
  { category: "sensors-smart-plugs", tone: "night", title: "Sensors & Plugs", text: "The small things that make a home feel intelligent." },
];

const catIdOf = (p: Product) => (typeof p.category === "object" ? p.category?.id : p.category);

function TileLinks({ learn, enquire, dark }: { learn: string; enquire: string; dark?: boolean }) {
  return (
    <div className="mt-4 flex items-center justify-center gap-3">
      <Link href={learn} className="btn-dark !px-5 !py-2 !text-[14px]">
        Learn more
      </Link>
      <Link href={enquire} className={`${dark ? "btn-outline-light !text-accent-light !ring-accent-light hover:!bg-accent-light hover:!text-ink" : "btn-outline"} !px-5 !py-2 !text-[14px]`}>
        Enquire
      </Link>
    </div>
  );
}

export default async function HomePage() {
  const [home, settings, categories, products, solutions, reviews] = await Promise.all([getHome(), getSettings(), getCategories(), getProducts(), getSolutions(), getReviews()]);

  const spotlight = (typeof home.spotlight === "object" ? home.spotlight : null) ?? products.find((p) => p.model === "LC820");
  const elite = products.find((p) => p.slug === "elite-series-touch-panel");
  const catBySlug = (slug: string) => categories.find((c) => c.slug === slug);
  const firstOf = (c?: Category) => (c ? products.find((p) => catIdOf(p) === c.id) : undefined);
  const lockCat = catBySlug("smart-door-locks");
  const locks = lockCat ? products.filter((p) => catIdOf(p) === lockCat.id) : [];
  const enquire = (p?: Product) => whatsappUrl(settings.whatsapp, `Hi LACASA, I'd like to know more about ${p?.name ?? "your products"}.`);

  const tiles = TILES.map((t) => {
    const cat = catBySlug(t.category);
    if (!cat) return null;
    const product = (t.model ? products.find((p) => p.model === t.model) : null) ?? firstOf(cat);
    const img = product?.images?.[0]?.image;
    const photo = t.tone === "photo" ? mediaUrl(cat.heroImage ?? cat.image ?? img, "large") : null;
    return {
      ...t,
      key: t.category,
      title: t.title ?? product?.model ?? cat.name,
      text: t.text ?? product?.tagline ?? cat.tagline ?? "",
      href: product && t.model ? productPath(product, categories) : `/products/${cat.slug}`,
      enquire: enquire(product),
      image: mediaUrl(img, "large"),
      alt: mediaAlt(img, product?.name ?? cat.name),
      photo,
    };
  }).filter((t): t is NonNullable<typeof t> => Boolean(t));

  const rating = settings.googleRating?.toFixed(1) ?? "5.0";
  const reasons = [
    { icon: Star, title: `${rating} stars on Google`, text: `Rated by ${settings.googleReviewCount ?? "our"} customers who live with LACASA every day.` },
    { icon: Users, title: "Free consultation", text: "Tell us about your home or project and we suggest exactly what fits." },
    { icon: Truck, title: "Delivered across India", text: "With installation support wherever you are." },
    { icon: MessageCircle, title: "Answers on WhatsApp", text: "Prices, photos and help from a real person on the team." },
    { icon: Mic, title: "Works with your voice", text: "Alexa and Google Assistant, on supported products." },
    { icon: BadgeCheck, title: "A registered Indian brand", text: "LACASA® is designed for Indian doors, homes and hotels." },
  ];

  const spotImg = spotlight?.images?.[0]?.image;
  const spotHref = spotlight ? productPath(spotlight, categories) : "/products";

  return (
    <>
      {/* Hero: the flagship lock */}
      <section className="overflow-hidden bg-white pb-6 pt-12 text-center sm:pt-16">
        <HeroShowcase image={mediaUrl(spotImg, "large")} alt={mediaAlt(spotImg, spotlight?.name ?? "LACASA smart lock")}>
          <h1 className="font-display text-[48px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[72px] lg:text-[88px]">{spotlight?.model ?? "LACASA"}</h1>
          <p className="mt-2 text-[24px] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[32px]">{home.spotlightTitle ?? "It knows your face."}</p>
          <p className="subhead mt-3 max-w-[48ch]">{spotlight?.tagline ?? home.heroText}</p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a href={enquire(spotlight)} target="_blank" rel="noopener noreferrer" className="btn-dark">
              Enquire on WhatsApp
            </a>
            <Link href={spotHref} className="btn-outline">
              Learn more
            </Link>
          </div>
        </HeroShowcase>
      </section>

      {/* Elite Series: full-width black tile */}
      {elite ? (
        <section className="container-wide mt-3">
          <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-night px-6 pt-14 text-center text-white sm:pt-16">
            <p className="text-[17px] font-semibold text-mist">Elite Series</p>
            <h2 className="headline mt-1 !text-white">Touch, perfected.</h2>
            <p className="subhead mx-auto mt-3 max-w-[40ch] !text-mist">{elite.tagline ?? "Glass touch panels for every light, fan and curtain in the room."}</p>
            <TileLinks learn={productPath(elite, categories)} enquire="/quote" dark />
            <Reveal className="relative mx-auto mt-10 h-[260px] max-w-[880px] sm:h-[420px]">
              <Image src={mediaUrl(elite.images?.[0]?.image, "large") ?? ""} alt={mediaAlt(elite.images?.[0]?.image, elite.name)} fill sizes="(min-width:1024px) 880px, 100vw" className="object-contain object-bottom" />
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* Product tiles */}
      <section className="container-wide mt-3 grid gap-3 md:grid-cols-2">
        {tiles.map((t) => {
          const dark = t.tone !== "stone";
          return (
            <article
              key={t.key}
              className={`group relative flex h-[520px] flex-col items-center overflow-hidden rounded-[var(--radius-card)] px-6 pt-12 text-center sm:h-[580px] ${
                t.tone === "stone" ? "bg-stone text-ink" : "bg-night-tile text-white"
              }`}
            >
              {t.photo ? (
                <div className="absolute inset-x-0 bottom-0 h-[64%]">
                  <Image src={t.photo} alt={t.alt} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-[var(--ease-lux)] group-hover:scale-[1.03]" />
                  <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-night-tile to-transparent" />
                </div>
              ) : null}
              <div className="relative z-10">
                <h2 className="text-[32px] font-semibold leading-tight tracking-[-0.025em] sm:text-[40px]">{t.title}</h2>
                <p className={`mx-auto mt-2 max-w-[32ch] text-[17px] leading-snug sm:text-[19px] ${dark ? "text-white/80" : "text-charcoal"}`}>{t.text}</p>
                <TileLinks learn={t.href} enquire={t.enquire} dark={dark} />
              </div>
              {!t.photo && t.image ? (
                <div className="relative mt-6 w-full flex-1">
                  <Image src={t.image} alt={t.alt} fill sizes="(min-width:768px) 40vw, 90vw" className={`object-contain object-bottom pb-8 transition-transform duration-700 ease-[var(--ease-lux)] group-hover:scale-[1.03] ${dark ? "" : "mix-blend-multiply"}`} />
                </div>
              ) : null}
            </article>
          );
        })}
      </section>

      {/* Lock line-up */}
      {locks.length ? (
        <section className="mt-3 bg-stone py-20 sm:py-28">
          <div className="container-lux">
            <SectionHead title="Which lock is right for your door?" text="Every LACASA lock opens with your fingerprint. Choose the face recognition, camera and finish that suit your home." href={`/products/${lockCat!.slug}`} linkText="Compare all door locks" />
          </div>
          <div className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-4 sm:scroll-px-8 sm:px-8 xl:px-[calc((100vw-1180px)/2+2rem)]">
            {locks.slice(0, 8).map((p, i) => (
              <div key={p.id} className="w-[290px] shrink-0 snap-start sm:w-[320px]">
                <ProductCard product={p} settings={settings} categories={categories} tone="white" preload={i < 2} />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Why LACASA */}
      <section className="py-20 sm:py-28">
        <div className="container-lux">
          <SectionHead title="Why people choose LACASA." text="Premium hardware is only half of it. Here is what comes with every lock, panel and curtain." />
        </div>
        <div className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-6 sm:scroll-px-8 sm:px-8 xl:px-[calc((100vw-1180px)/2+2rem)]">
          {reasons.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card-lux flex w-[280px] shrink-0 snap-start flex-col bg-stone p-8 shadow-none sm:w-[300px]">
              <Icon className="size-8 text-accent" strokeWidth={1.5} />
              <h3 className="mt-6 text-[24px] font-semibold leading-tight tracking-[-0.02em]">{title}</h3>
              <p className="mt-3 text-[17px] leading-snug text-smoke">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Solutions */}
      {solutions.length ? (
        <section className="container-lux pb-20 sm:pb-28">
          <SectionHead title="Made for every kind of space." text="Whether it's your own home or a full residential project, we plan it with you." />
          <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {solutions.map((s) => (
              <Link key={s.id} href={`/solutions/${s.slug}`} className="group flex min-h-[220px] flex-col rounded-[var(--radius-card)] bg-stone p-7 transition-colors hover:bg-sand">
                <h3 className="text-[24px] font-semibold leading-tight tracking-[-0.02em]">{s.menuLabel || s.title}</h3>
                <p className="mt-3 line-clamp-3 text-[15px] leading-snug text-smoke">{s.headline}</p>
                <span className="mt-auto inline-flex items-center gap-1 pt-5 text-[15px] text-accent group-hover:underline">
                  Explore <ChevronRight className="size-3.5" strokeWidth={2.2} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Reviews */}
      {reviews.length ? (
        <section className="py-20 sm:py-28">
          <div className="container-lux">
            <SectionHead title={`${rating} out of 5 on Google.`} text="What homeowners say after living with LACASA." href={settings.googleReviewsUrl ?? undefined} linkText="Read all reviews" />
          </div>
          <div className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-6 sm:px-8 xl:px-[calc((100vw-1180px)/2+2rem)]">
            {reviews.slice(0, 8).map((r) => (
              <figure key={r.id} className="flex w-[320px] shrink-0 snap-start flex-col rounded-[var(--radius-card)] bg-stone p-8 sm:w-[360px]">
                <Stars rating={r.rating ?? 5} />
                <blockquote className="mt-5 flex-1 text-[19px] leading-snug tracking-[-0.01em]">“{r.text}”</blockquote>
                <figcaption className="mt-6 text-[15px]">
                  <span className="font-semibold">{r.author}</span>
                  {r.detail ? <span className="text-smoke">, {r.detail}</span> : null}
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
