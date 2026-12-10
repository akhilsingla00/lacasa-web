import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Download, Phone } from "lucide-react";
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

  return (
    <>
      <div className="container-lux pt-8">
        <Breadcrumbs items={[{ name: "Products", path: "/products" }, ...(cat ? [{ name: cat.name, path: `/products/${cat.slug}` }] : []), { name: p.name, path }]} />
      </div>

      <section className="container-lux grid gap-12 py-10 lg:grid-cols-2 lg:gap-16 lg:py-14">
        <Gallery images={images} name={p.name} />

        <div className="lg:pt-6">
          <div className="flex flex-wrap items-center gap-3">
            {p.model ? <span className="eyebrow">{p.model}</span> : null}
            {p.badge ? <span className="rounded-full bg-ink px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-stone">{p.badge}</span> : null}
          </div>
          <h1 className="display mt-4 text-5xl lg:text-6xl">{p.name}</h1>
          {p.tagline ? <p className="mt-4 text-lg text-smoke">{p.tagline}</p> : null}
          <div className="mt-8">
            <PriceTag info={price} size="lg" showNote />
          </div>

          {p.finishes?.length ? (
            <div className="mt-8">
              <p className="text-xs uppercase tracking-[0.2em] text-smoke">Finishes</p>
              <ul className="mt-3 flex flex-wrap gap-3">
                {p.finishes.map((f) => (
                  <li key={f.id} className="inline-flex items-center gap-2 rounded-full bg-stone py-1.5 pl-1.5 pr-4 text-sm">
                    <span className="size-6 rounded-full ring-1 ring-ink/10" style={{ background: f.swatch || "#ccc" }} />
                    {f.name}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href={whatsappUrl(settings.whatsapp, waText)} target="_blank" rel="noopener noreferrer" className="btn bg-whatsapp text-white hover:brightness-110">
              <WhatsAppGlyph className="size-4" /> Enquire on WhatsApp
            </a>
            <a href={telUrl(settings.phone)} className="btn-dark">
              <Phone className="size-4" strokeWidth={1.5} /> Call {settings.phone}
            </a>
            <AddToQuote variant="button" item={{ id: String(p.id), slug: p.slug, name: p.name, model: p.model, image: mediaUrl(p.images?.[0]?.image, "card"), href: path }} />
          </div>
          <p className="mt-4 text-xs text-smoke">Installation available across India. Ask us about project and dealer pricing.</p>

          {p.summary ? <p className="mt-10 border-t border-line pt-8 leading-relaxed text-charcoal/85">{p.summary}</p> : null}

          {p.highlights?.length ? (
            <ul className="mt-6 space-y-3 text-sm text-charcoal/85">
              {p.highlights.map((h) => (
                <li key={h.id} className="flex gap-3">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-bronze" />
                  {h.text}
                </li>
              ))}
            </ul>
          ) : null}

          {p.unlockMethods?.length ? (
            <div className="mt-10">
              <p className="text-xs uppercase tracking-[0.2em] text-smoke">{p.unlockMethods.length} ways to unlock</p>
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {p.unlockMethods.map((m) => (
                  <li key={m} className="flex items-center gap-3 rounded-2xl bg-stone px-4 py-3 text-[13px]">
                    <UnlockIcon method={m} className="size-5 text-bronze-deep" />
                    {unlockLabel(m)}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {p.doorTypes?.length ? <p className="mt-6 text-sm text-smoke">Suits: {p.doorTypes.map(doorTypeLabel).join(", ")}</p> : null}
        </div>
      </section>

      {p.specs?.length ? (
        <section className="bg-stone">
          <div className="container-lux grid gap-10 py-20 lg:grid-cols-[1fr_2fr] lg:py-28">
            <div>
              <p className="eyebrow">Specifications</p>
              <h2 className="display mt-4 text-4xl lg:text-5xl">The details.</h2>
            </div>
            <Reveal>
              <dl className="divide-y divide-line border-y border-line">
                {p.specs.map((s) => (
                  <div key={s.id} className="grid grid-cols-[minmax(120px,1fr)_2fr] gap-6 py-4 text-sm">
                    <dt className="text-smoke">{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
              {p.downloads?.length ? (
                <div className="mt-8 flex flex-wrap gap-3">
                  {p.downloads.map((d) =>
                    isMedia(d.file) && d.file.url ? (
                      <a key={d.id} href={d.file.url} target="_blank" rel="noopener noreferrer" className="btn-outline">
                        <Download className="size-4" strokeWidth={1.5} /> {d.label}
                      </a>
                    ) : null,
                  )}
                </div>
              ) : null}
            </Reveal>
          </div>
        </section>
      ) : null}

      {p.video ? (
        <section className="container-lux py-20">
          <div className="relative aspect-video overflow-hidden rounded-[2rem] bg-ink">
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
            <h2 className="display text-4xl lg:text-5xl">You may also like</h2>
            {cat ? (
              <Link href={`/products/${cat.slug}`} className="link-lux">
                All {cat.name.toLowerCase()}
              </Link>
            ) : null}
          </div>
          <div className="mt-12 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {related.slice(0, 4).map((r) => (
              <ProductCard key={r.id} product={r} settings={settings} categories={categories} />
            ))}
          </div>
        </section>
      ) : null}

      <CtaBand settings={settings} />
      <JsonLd data={productJsonLd(p, settings, path)} />
    </>
  );
}
