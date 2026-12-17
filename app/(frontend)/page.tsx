import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarCheck, GitCompareArrows, LayoutGrid, ScanFace } from "lucide-react";
import type { Category, Product } from "@/payload-types";
import { getCategories, getHome, getProducts, getProjects, getReviews, getSettings, getSolutions, productPath } from "@/lib/cms/queries";
import { mediaAlt, mediaUrl } from "@/lib/media";
import { whatsappUrl } from "@/lib/contact";
import { HeroDoor } from "@/components/home/HeroDoor";
import { Lineup, type LineupGroup } from "@/components/home/Lineup";
import { EliteGlow } from "@/components/home/EliteGlow";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import { CtaBand } from "@/components/CtaBand";
import { Stars } from "@/components/Stars";
import { WhatsAppGlyph } from "@/components/ContactBar";

export const revalidate = 300;

const catIdOf = (p: Product) => (typeof p.category === "object" ? p.category?.id : p.category);

/* The door scene shows the LC820's front plate, cut from its catalogue photo. */
const DOOR_LOCK = { src: "/home/lc820-exterior.webp", alt: "Front of the LACASA LC820 smart lock, with camera, keypad and fingerprint reader" };

/* Lock groups for the line-up, by category. Each shows only if the category exists. */
const LINEUP = [
  { slug: "smart-door-locks", label: "Main doors" },
  { slug: "glass-door-locks", label: "Glass doors" },
  { slug: "hotel-door-locks", label: "Hotel rooms" },
];

/* The "rest of the house" grid: each tile is a category, shown only if it exists. */
const ROOMS = [
  { slug: "motorized-curtains", photo: true, span: "md:row-span-2" },
  { slug: "video-doorbells", photo: true, span: "" },
  { slug: "sensors-smart-plugs", photo: false, span: "" },
];

const TOOLS = [
  { href: "/lock-finder", icon: ScanFace, title: "Find the right lock", text: "Four questions about your door and family." },
  { href: "/planner", icon: LayoutGrid, title: "Plan your smart home", text: "Room by room, with an estimate as you go." },
  { href: "/compare", icon: GitCompareArrows, title: "Compare locks", text: "Any two or three, side by side." },
  { href: "/book-visit", icon: CalendarCheck, title: "Book a free home visit", text: "We measure, demonstrate and quote." },
];

export default async function HomePage() {
  const [home, settings, categories, products, solutions, reviews, projects] = await Promise.all([getHome(), getSettings(), getCategories(), getProducts(), getSolutions(), getReviews(), getProjects()]);

  const spotlight = (typeof home.spotlight === "object" ? home.spotlight : null) ?? products.find((p) => p.model === "LC820");
  const spotHref = spotlight ? productPath(spotlight, categories) : "/products";
  const elite = products.find((p) => p.slug === "elite-series-touch-panel");
  const catBySlug = (slug: string) => categories.find((c) => c.slug === slug);
  const productsOf = (c?: Category) => (c ? products.filter((p) => catIdOf(p) === c.id) : []);
  const ask = (what: string) => whatsappUrl(settings.whatsapp, `Hi LACASA, I'd like to know more about ${what}.`);

  const curtains = catBySlug("motorized-curtains");
  const inside = curtains?.heroImage ?? curtains?.image ?? home.heroImage;

  const groups = LINEUP.map((g): LineupGroup | null => {
    const cat = catBySlug(g.slug);
    if (!cat) return null;
    const items = productsOf(cat).map((p) => {
      const img = p.images?.[0]?.image;
      return {
        id: String(p.id),
        model: p.model || p.name,
        name: p.model ? p.name.replace(p.model, "").trim() || p.name : (p.tagline ?? ""),
        href: productPath(p, categories),
        image: mediaUrl(img, "card"),
        alt: mediaAlt(img, p.name),
        badge: p.badge,
      };
    });
    return items.length ? { key: g.slug, label: g.label, href: `/products/${cat.slug}`, items } : null;
  }).filter((g): g is LineupGroup => Boolean(g));

  const rooms = ROOMS.map((r) => {
    const cat = catBySlug(r.slug);
    if (!cat) return null;
    const first = productsOf(cat)[0];
    // A photo of the product in use when one exists, otherwise the product itself.
    const photo = r.photo ? (r.slug === "motorized-curtains" ? (cat.heroImage ?? cat.image) : (first?.images?.[1]?.image ?? cat.heroImage)) : null;
    const product = first?.images?.[0]?.image ?? cat.image;
    return { ...r, cat, photo: mediaUrl(photo, "large"), photoAlt: mediaAlt(photo, cat.name), product: mediaUrl(product, "card"), productAlt: mediaAlt(product, cat.name) };
  }).filter((r): r is NonNullable<typeof r> => Boolean(r));

  const rating = settings.googleRating ? settings.googleRating.toFixed(1) : null;
  const proof = [
    rating ? { title: `${rating} on Google`, text: settings.googleReviewCount ? `${settings.googleReviewCount} reviews` : "Customer rating" } : null,
    { title: "Free home visit", text: "Measure, demo and quote" },
    { title: "Installed across India", text: "Delivery and setup support" },
    { title: "Real people on WhatsApp", text: "Prices, photos and help" },
  ].filter((x): x is { title: string; text: string } => Boolean(x));

  return (
    <>
      <HeroDoor
        lockImage={DOOR_LOCK.src}
        lockAlt={DOOR_LOCK.alt}
        insideImage={mediaUrl(inside, "large")}
        insideAlt={mediaAlt(inside, "A bright living room seen through the open door")}
        methods={(spotlight?.unlockMethods as string[] | undefined) ?? ["face", "fingerprint", "pin", "rfid", "wifi-app"]}
      >
        <Link href={spotHref} className="inline-flex items-baseline gap-2.5 text-[15px] font-medium">
          <span className="model-no text-[15px] text-accent">{spotlight?.model ?? "LC820"}</span>
          <span className="text-smoke">{spotlight?.badge ? `${spotlight.badge} smart lock` : "Smart door lock"}</span>
        </Link>
        <h1 className="display mt-4 text-[52px] sm:text-[76px] lg:text-[84px] xl:text-[96px]">{home.spotlightTitle ?? "It knows your face."}</h1>
        <p className="mt-6 max-w-[46ch] text-[18px] leading-[1.5] text-charcoal sm:text-[20px]">{home.spotlightText ?? spotlight?.tagline}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={ask(spotlight?.name ?? "your smart locks")} target="_blank" rel="noopener noreferrer" className="btn bg-whatsapp text-white hover:brightness-110">
            <WhatsAppGlyph className="size-4" /> Ask on WhatsApp
          </a>
          <Link href={spotHref} className="btn-outline">
            See the {spotlight?.model ?? "lock"}
          </Link>
        </div>
      </HeroDoor>

      {/* What comes with every order */}
      <section className="border-y border-line">
        <ul className="container-lux grid grid-cols-2 lg:grid-cols-4">
          {proof.map((p, i) => (
            <li
              key={p.title}
              className={`py-6 pr-4 ${i % 2 ? "border-l border-line pl-5 lg:pl-6" : ""} ${i === 2 ? "lg:border-l lg:pl-6" : ""} ${i > 1 ? "border-t border-line lg:border-t-0" : ""}`}
            >
              <span className="block text-[16px] font-semibold [font-stretch:110%]">{p.title}</span>
              <span className="block text-[14px] text-smoke">{p.text}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* The line-up */}
      {groups.length ? (
        <section className="py-20 sm:py-28">
          <div className="container-lux mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="headline max-w-[16ch]">A lock for every door in the house.</h2>
              <p className="subhead mt-4 max-w-[48ch]">Main doors, glass doors and hotel rooms. Open them with a fingerprint, a PIN, a card or your phone, depending on the model.</p>
            </div>
            <Link href="/lock-finder" className="link-lux shrink-0">
              Help me choose
            </Link>
          </div>
          <Lineup groups={groups} />
        </section>
      ) : null}

      {/* Elite Series */}
      {elite ? (
        <section className="bg-night py-20 text-white sm:py-28">
          <div className="container-lux grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)]">
            <div>
              <p className="text-[15px] font-medium text-accent-light">Elite Series touch panels</p>
              <h2 className="headline mt-3 max-w-[14ch] text-white">Glass switches, lit in your colour.</h2>
              <p className="mt-5 max-w-[44ch] text-[18px] leading-[1.5] text-white/70">{elite.tagline ?? "Toughened glass in a machined aluminium frame, with backlight colours and icons chosen for your home."}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={productPath(elite, categories)} className="btn-light">
                  See the Elite Series
                </Link>
                <a href={ask(elite.name)} target="_blank" rel="noopener noreferrer" className="btn-outline-light">
                  Ask about your rooms
                </a>
              </div>
            </div>
            <EliteGlow image={mediaUrl(elite.images?.[0]?.image, "large") ?? ""} alt={mediaAlt(elite.images?.[0]?.image, elite.name)} />
          </div>
        </section>
      ) : null}

      {/* The rest of the house */}
      {rooms.length ? (
        <section className="py-20 sm:py-28">
          <div className="container-lux">
            <h2 className="headline max-w-[18ch]">Then the rest of the house.</h2>
            <p className="subhead mt-4 max-w-[46ch]">Curtains, doorbells, sensors and plugs, controlled from your phone and by voice on supported products.</p>
            <div className="mt-12 grid auto-rows-[minmax(300px,auto)] gap-3 md:grid-cols-2">
              {rooms.map((r) => (
                <Link
                  key={r.slug}
                  href={`/products/${r.cat.slug}`}
                  className={`group relative flex min-h-[300px] flex-col overflow-hidden rounded-[var(--radius-card)] p-7 sm:p-9 ${r.span} ${r.photo ? "justify-end text-white" : "bg-stone"}`}
                >
                  {r.photo ? (
                    <>
                      <Image src={r.photo} alt={r.photoAlt} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-lux)] group-hover:scale-[1.03]" />
                      <span className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
                    </>
                  ) : r.product ? (
                    <span className="absolute inset-y-6 right-4 w-[45%]">
                      <Image src={r.product} alt={r.productAlt} fill sizes="300px" className="object-contain object-right mix-blend-multiply transition-transform duration-700 group-hover:-translate-y-1" />
                    </span>
                  ) : null}
                  <span className={`relative ${r.photo ? "" : "mt-auto max-w-[55%]"}`}>
                    <span className="block text-[26px] font-semibold leading-tight tracking-[-0.02em] [font-stretch:114%] sm:text-[30px]">{r.cat.name}</span>
                    {r.cat.tagline ? <span className={`mt-2 block max-w-[34ch] text-[16px] leading-snug ${r.photo ? "text-white/80" : "text-smoke"}`}>{r.cat.tagline}</span> : null}
                    <span className={`mt-4 inline-flex items-center gap-1 text-[15px] font-medium ${r.photo ? "text-white" : "text-accent"}`}>
                      View the range <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.8} />
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Help choosing */}
      <section className="border-t border-line py-20 sm:py-24">
        <div className="container-lux grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <h2 className="headline max-w-[12ch]">Not sure where to start?</h2>
            <p className="subhead mt-4 max-w-[36ch]">Each takes a couple of minutes and ends with a message to us that&apos;s already filled in.</p>
          </div>
          <ul className="border-t border-line">
            {TOOLS.map(({ href, icon: Icon, title, text }) => (
              <li key={href} className="border-b border-line">
                <Link href={href} className="group flex items-center gap-5 py-6">
                  <Icon className="size-7 shrink-0 text-accent" strokeWidth={1.3} />
                  <span className="flex-1">
                    <span className="block text-[22px] font-semibold leading-tight [font-stretch:112%] transition-colors group-hover:text-accent sm:text-[26px]">{title}</span>
                    <span className="mt-1 block text-[15px] text-smoke">{text}</span>
                  </span>
                  <ArrowUpRight className="size-6 shrink-0 text-mist transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" strokeWidth={1.5} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Who we work with */}
      {solutions.length ? (
        <section className="bg-stone py-20 sm:py-24">
          <div className="container-lux">
            <h2 className="headline max-w-[18ch]">For your home, or for a hundred of them.</h2>
            <div className="mt-12 grid gap-px overflow-hidden rounded-[var(--radius-card)] bg-line sm:grid-cols-2 lg:grid-cols-4">
              {solutions.map((s) => {
                const img = mediaUrl(s.image, "card");
                return (
                  <Link key={s.id} href={`/solutions/${s.slug}`} className="group flex min-h-[280px] flex-col bg-paper p-7 transition-colors hover:bg-white">
                    {img ? (
                      <span className="relative mb-6 block aspect-[16/10] overflow-hidden rounded-[8px]">
                        <Image src={img} alt="" fill sizes="(min-width:1024px) 270px, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                      </span>
                    ) : null}
                    <span className="text-[22px] font-semibold leading-tight [font-stretch:112%]">{s.menuLabel || s.title}</span>
                    <span className="mt-2 line-clamp-3 text-[15px] leading-snug text-smoke">{s.headline}</span>
                    <span className="mt-auto inline-flex items-center gap-1 pt-5 text-[15px] font-medium text-accent">
                      How we help <ArrowUpRight className="size-4" strokeWidth={1.8} />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* Projects */}
      {projects.length ? (
        <section className="py-20 sm:py-28">
          <div className="container-lux flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="headline max-w-[16ch]">Homes we&apos;ve fitted.</h2>
            <Link href="/projects" className="link-lux shrink-0">
              See all projects
            </Link>
          </div>
          <ul className="no-scrollbar mt-12 flex snap-x gap-3 overflow-x-auto rail-pad pb-4">
            {projects.slice(0, 8).map((pr) => {
              const img = mediaUrl(pr.image, "large");
              return (
                <li key={pr.id} className="w-[300px] shrink-0 snap-start sm:w-[420px]">
                  <Link href="/projects" className="group relative block aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-stone">
                    {img ? <Image src={img} alt={mediaAlt(pr.image, pr.title)} fill sizes="420px" className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-lux)] group-hover:scale-105" /> : null}
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-5 pt-16 text-white">
                      <span className="block text-[17px] font-semibold">{pr.title}</span>
                      {pr.location ? <span className="block text-[13px] text-white/75">{pr.location}</span> : null}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {/* Reviews: only real ones entered in the admin */}
      {reviews.length ? (
        <section className="py-20 sm:py-28">
          <div className="container-lux flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="headline max-w-[16ch]">{rating ? `${rating} out of 5 on Google.` : "What customers say."}</h2>
            {settings.googleReviewsUrl ? (
              <a href={settings.googleReviewsUrl} target="_blank" rel="noopener noreferrer" className="link-lux shrink-0">
                Read every review
              </a>
            ) : null}
          </div>
          <div className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-3 overflow-x-auto rail-pad pb-6">
            {reviews.slice(0, 8).map((r) => (
              <figure key={r.id} className="flex w-[320px] shrink-0 snap-start flex-col rounded-[var(--radius-card)] bg-white p-8 sm:w-[380px]">
                <Stars rating={r.rating ?? 5} />
                <blockquote className="mt-5 flex-1 text-[18px] leading-snug">“{r.text}”</blockquote>
                <figcaption className="mt-6 text-[15px]">
                  <span className="font-semibold">{r.author}</span>
                  {r.detail ? <span className="text-smoke">, {r.detail}</span> : null}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      <RecentlyViewed className="pb-20" title="Pick up where you left off." />

      <CtaBand settings={settings} />
    </>
  );
}
