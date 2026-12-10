import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Product } from "@/payload-types";
import { getCategories, getSettings, getSolution, getSolutions } from "@/lib/cms/queries";
import { mediaAlt, mediaUrl } from "@/lib/media";
import { PageHero } from "@/components/PageHero";
import { ProductCard } from "@/components/ProductCard";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Reveal } from "@/components/Reveal";

export const revalidate = 300;
type Args = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getSolutions()).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const s = await getSolution((await params).slug);
  if (!s) return {};
  return { title: s.seo?.title || s.title, description: s.seo?.description || s.intro, alternates: { canonical: `/solutions/${s.slug}` } };
}

const CUSTOMER_FOR: Record<string, string> = { homes: "homeowner", builders: "builder", installers: "installer", hotels: "hotel" };

export default async function SolutionPage({ params }: Args) {
  const { slug } = await params;
  const s = await getSolution(slug);
  if (!s) notFound();
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  const img = mediaUrl(s.image, "original");
  const products = (s.products ?? []).filter((p): p is Product => typeof p === "object" && p._status === "published");
  return (
    <>
      <PageHero eyebrow={s.title} title={s.headline} text={s.intro} crumbs={[{ name: "Solutions", path: `/solutions/${s.slug}` }, { name: s.menuLabel || s.title, path: `/solutions/${s.slug}` }]} />
      {img ? (
        <section className="container-lux">
          <div className="relative aspect-[21/9] overflow-hidden rounded-[var(--radius-card)] bg-ink">
            <Image src={img} alt={mediaAlt(s.image, s.title)} fill preload sizes="100vw" className="object-cover" />
          </div>
        </section>
      ) : null}
      {s.benefits?.length ? (
        <section className="container-lux py-24">
          <div className="grid gap-px overflow-hidden rounded-[var(--radius-card)] bg-line sm:grid-cols-2 lg:grid-cols-4">
            {s.benefits.map((b, i) => (
              <Reveal key={b.id} delay={i * 0.06} className="h-full">
                <div className="h-full bg-paper p-8">
                  <span className="text-[17px] font-semibold text-accent">0{i + 1}</span>
                  <h3 className="mt-8 text-lg font-medium">{b.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-smoke">{b.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}
      {products.length ? (
        <section className="container-lux pb-24">
          <h2 className="text-[32px] font-semibold leading-tight tracking-[-0.025em] sm:text-[40px]">Recommended</h2>
          <div className="mt-12 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} settings={settings} categories={categories} />
            ))}
          </div>
        </section>
      ) : null}
      <section className="bg-stone">
        <div className="container-lux grid gap-12 py-24 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="eyebrow">Talk to us</p>
            <h2 className="mt-1 text-[32px] font-semibold leading-tight tracking-[-0.025em] sm:text-[40px]">{s.ctaText || "Get in touch"}</h2>
            <p className="mt-5 max-w-md text-smoke">Share a few details and our team will call you back with recommendations and pricing.</p>
          </div>
          <div className="rounded-[var(--radius-card)] bg-stone p-6 sm:p-10">
            <EnquiryForm kind={slug === "installers" ? "partner" : "quote"} defaultCustomerType={CUSTOMER_FOR[slug]} companyField={slug !== "homes"} submitLabel={s.ctaText || "Send"} />
          </div>
        </div>
      </section>
    </>
  );
}
