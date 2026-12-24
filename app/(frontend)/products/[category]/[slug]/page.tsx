import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { CalendarCheck, Download, Phone, ShieldCheck, Truck } from "lucide-react";
import type { Product } from "@/payload-types";
import { categorySlugOf, getCategories, getPayloadClient, getProduct, getProducts, getSettings } from "@/lib/cms/queries";
import { isMedia, mediaAlt, mediaUrl } from "@/lib/media";
import { priceInfo } from "@/lib/price";
import { siteUrl, telUrl, whatsappUrl } from "@/lib/contact";
import { doorTypeLabel, unlockLabel } from "@/lib/catalog";
import { productJsonLd } from "@/lib/structuredData";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Gallery } from "@/components/catalog/Gallery";
import { PriceTag } from "@/components/PriceTag";
import { UnlockIcon } from "@/components/UnlockIcons";
import { AddToQuote } from "@/components/AddToQuote";
import { WhatsAppGlyph } from "@/components/ContactBar";
import { ProductCard } from "@/components/ProductCard";
import { Faqs } from "@/components/Faqs";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/Reveal";
import { CtaBand } from "@/components/CtaBand";
import { CompareToggle } from "@/components/compare/CompareToggle";
import { ShareButton } from "@/components/ShareButton";
import { RecentlyViewed, RecordView } from "@/components/RecentlyViewed";

export const revalidate = 300;

type Args = { params: Promise<{ category: string; slug: string }> };

export async function generateStaticParams() {
  const payload = await getPayloadClient();
  const res = await payload.find({ collection: "products", where: { _status: { equals: "published" } }, depth: 1, limit: 500 });
  return res.docs.map((p) => ({ category: categorySlugOf(p), slug: p.slug }));
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug, category } = await params;
  const p = await getProduct(slug);
  if (!p) return {};
  const image = mediaUrl(p.seo?.image ?? p.images?.[0]?.image, "large");
  return {
    title: p.seo?.title || p.name,
    description: p.seo?.description || p.summary || p.tagline || undefined,
    alternates: { canonical: `/products/${category}/${p.slug}` },
    openGraph: { title: p.name, description: p.tagline ?? undefined, images: image ? [image] : undefined },
  };
}

export default async function ProductPage({ params }: Args) {
  const { slug, category } = await params;
  const p = await getProduct(slug);
  if (!p) notFound();
  const catSlug = categorySlugOf(p);
  if (catSlug !== category) permanentRedirect(`/products/${catSlug}/${p.slug}`);
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  const cat = typeof p.category === "object" ? p.category : categories.find((c) => c.id === p.category);
  const path = `/products/${catSlug}/${p.slug}`;
  const price = priceInfo(p, settings);
  const images = (p.images ?? []).map((i) => ({ src: mediaUrl(i.image, "large") ?? "", alt: mediaAlt(i.image, p.name) })).filter((i) => i.src);
  const waText = `Hi LACASA, I'm interested in the ${p.name}${p.model ? ` (${p.model})` : ""}. Please share the price and availability.\n${siteUrl()}${path}`;

  const relatedPicked = (p.related ?? []).filter((r): r is Product => typeof r === "object" && r._status === "published");
  const related = relatedPicked.length ? relatedPicked : (await getProducts(String(cat?.id))).filter((x) => x.id !== p.id).slice(0, 4);

  const quoteItem = { id: String(p.id), slug: p.slug, name: p.name, model: p.model, image: mediaUrl(p.images?.[0]?.image, "card"), href: path };

  return (
    <>
      {/* Product sub-nav */}
      <div className="glass sticky top-16 z-40 border-b border-ink/[0.08]">
        <div className="mx-auto flex h-[52px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-8">
          <p className="model-no truncate text-[18px] sm:text-[20px]">{p.model || p.name}</p>
          <div className="flex shrink-0 items-center gap-5">
            <nav className="hidden items-center gap-5 text-[14px] text-ink/70 sm:flex" aria-label={`${p.name} sections`}>
              <a href="#overview" className="hover:text-ink">Overview</a>
              {p.highlights?.length ? <a href="#highlights" className="hover:text-ink">Highlights</a> : null}
              {p.specs?.length ? <a href="#specs" className="hover:text-ink">Tech specs</a> : null}
            </nav>
            <a href={whatsappUrl(settings.whatsapp, waText)} target="_blank" rel="noopener noreferrer" className="btn bg-whatsapp !min-h-9 !px-3.5 !py-1 !text-[14px] text-white hover:brightness-110">
              Enquire
            </a>
          </div>
        </div>
      </div>

      <div className="container-lux pt-6">
        <Breadcrumbs items={[{ name: "Products", path: "/products" }, ...(cat ? [{ name: cat.name, path: `/products/${cat.slug}` }] : []), { name: p.name, path }]} />
      </div>

      <section id="overview" className="container-lux grid scroll-mt-28 gap-10 pb-16 pt-6 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:pb-24">
        <Gallery images={images} name={p.name} />

        <div className="lg:pt-4">
          <p className="flex items-center gap-3">
            {p.badge ? <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[12px] font-medium text-accent">{p.badge}</span> : null}
          </p>
          <h1 className="mt-2">
            {p.model ? <span className="display block text-[76px] sm:text-[104px]">{p.model} </span> : null}
            <span className={p.model ? "mt-1 block text-[20px] font-medium" : "display block text-[46px] sm:text-[60px]"}>{p.model ? p.name.replace(p.model, "").trim() || p.name : p.name}</span>
          </h1>
          {p.tagline ? <p className="mt-3 text-[19px] leading-snug text-charcoal sm:text-[21px]">{p.tagline}</p> : null}
          <div className="mt-6">
            <PriceTag info={price} size="lg" showNote />
          </div>

          {p.finishes?.length ? (
            <div className="mt-8 border-t border-line pt-6">
              <p className="text-[17px] font-semibold">Finish. <span className="font-normal text-smoke">Available in {p.finishes.length}.</span></p>
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-3">
                {p.finishes.map((f) => (
                  <li key={f.id} className="flex flex-col items-center gap-1.5 text-[12px] text-smoke">
                    <span className="size-8 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]" style={{ background: f.swatch || "#ccc" }} />
                    {f.name}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <a href={whatsappUrl(settings.whatsapp, waText)} target="_blank" rel="noopener noreferrer" className="btn w-full bg-whatsapp !py-3.5 text-white hover:brightness-110">
              <WhatsAppGlyph className="size-4" /> Enquire on WhatsApp
            </a>
            <AddToQuote variant="button" className="w-full !py-3.5" item={quoteItem} />
          </div>
          <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-smoke">
            <a href={telUrl(settings.phone)} className="inline-flex items-center gap-1.5 text-accent hover:underline">
              <Phone className="size-3.5" strokeWidth={1.8} /> Call {settings.phone}
            </a>
            <CompareLink slug={p.slug} name={p.name} />
            <ShareButton title={p.name} text={p.tagline ?? undefined} />
          </p>

          <ul className="mt-6 grid gap-px overflow-hidden rounded-[var(--radius-plate)] bg-line text-[14px] sm:grid-cols-3">
            <li className="flex items-center gap-2.5 bg-stone px-4 py-3.5">
              <Truck className="size-4 shrink-0 text-ink" strokeWidth={1.5} /> Delivery & installation across India
            </li>
            <li className="flex items-center gap-2.5 bg-stone px-4 py-3.5">
              <ShieldCheck className="size-4 shrink-0 text-ink" strokeWidth={1.5} /> Warranty & after-sales support
            </li>
            <li className="bg-stone">
              <Link href="/book-visit" className="flex h-full items-center gap-2.5 px-4 py-3.5 text-accent hover:underline">
                <CalendarCheck className="size-4 shrink-0" strokeWidth={1.5} /> Book a free home visit
              </Link>
            </li>
          </ul>

          {p.unlockMethods?.length ? (
            <div className="mt-8 border-t border-line pt-6">
              <p className="text-[17px] font-semibold">{p.unlockMethods.length} ways to unlock.</p>
              <ul className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {p.unlockMethods.map((m) => (
                  <li key={m} className="flex flex-col items-center gap-2 rounded-[var(--radius-plate)] bg-stone px-2 py-4 text-center text-[13px] leading-tight text-charcoal">
                    <UnlockIcon method={m} className="size-6 text-accent" />
                    {unlockLabel(m)}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {p.doorTypes?.length ? <p className="mt-5 text-[14px] text-smoke">Suits {p.doorTypes.map(doorTypeLabel).join(", ").toLowerCase()}.</p> : null}
        </div>
      </section>

      {p.summary || p.highlights?.length ? (
        <section id="highlights" className="scroll-mt-28 bg-night py-20 text-white sm:py-28">
          <div className="container-lux">
            <h2 className="headline max-w-[16ch] text-white">What sets the {p.model || "product"} apart.</h2>
            {p.summary ? <p className="subhead mt-5 max-w-[56ch] !text-white/80">{p.summary}</p> : null}
            {p.highlights?.length ? (
              <Reveal>
                <ul className="mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                  {p.highlights.map((h) => (
                    <li key={h.id} className="border-t border-white/30 pt-5 font-display text-[26px] font-[450] leading-[1.15] sm:text-[30px]">
                      {h.text}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ) : null}
          </div>
        </section>
      ) : null}

      {p.specs?.length ? (
        <section id="specs" className="container-lux scroll-mt-28 py-20 sm:py-28">
          <h2 className="headline border-b border-line pb-6">Tech specs</h2>
          <dl className="divide-y divide-line">
            {p.specs.map((s) => (
              <div key={s.id} className="grid gap-1 py-5 sm:grid-cols-[240px_1fr] sm:gap-8">
                <dt className="text-[17px] font-semibold">{s.label}</dt>
                <dd className="text-[17px] text-charcoal">{s.value}</dd>
              </div>
            ))}
          </dl>
          {p.downloads?.length ? (
            <div className="mt-8 flex flex-wrap gap-3">
              {p.downloads.map((d) =>
                isMedia(d.file) && d.file.url ? (
                  <a key={d.id} href={d.file.url} target="_blank" rel="noopener noreferrer" className="btn-outline">
                    <Download className="size-4" strokeWidth={1.6} /> {d.label}
                  </a>
                ) : null,
              )}
            </div>
          ) : null}
        </section>
      ) : null}

      {p.video ? (
        <section className="container-lux py-20">
          <div className="relative aspect-video overflow-hidden rounded-[var(--radius-card)] bg-ink">
            <iframe
              className="absolute inset-0 size-full"
              src={`https://www.youtube-nocookie.com/embed/${(p.video.match(/(?:v=|be\/|shorts\/)([\w-]{11})/) ?? [])[1] ?? ""}`}
              title={`${p.name} video`}
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </section>
      ) : null}

      {p.faqs?.length ? (
        <section className="container-lux py-20 lg:py-28">
          <Faqs faqs={p.faqs} />
        </section>
      ) : null}

      {related.length ? (
        <section className="container-lux py-16 lg:py-24">
          <div className="flex items-end justify-between gap-6">
            <h2 className="headline">You may also like.</h2>
            {cat ? (
              <Link href={`/products/${cat.slug}`} className="link-lux shrink-0">
                All {cat.name.toLowerCase()}
              </Link>
            ) : null}
          </div>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {related.slice(0, 4).map((r) => (
              <ProductCard key={r.id} product={r} settings={settings} categories={categories} />
            ))}
          </div>
        </section>
      ) : null}

      <RecordView slug={p.slug} />
      <RecentlyViewed exclude={p.slug} className="pb-16 lg:pb-24" />

      <CtaBand settings={settings} />
      <JsonLd data={productJsonLd(p, settings, path)} />
    </>
  );
}

function CompareLink({ slug, name }: { slug: string; name: string }) {
  return <CompareToggle slug={slug} name={name} className="!bg-transparent !px-0 !py-0 !text-[14px] !font-normal !text-accent !ring-0 hover:underline aria-pressed:!text-ink" />;
}
