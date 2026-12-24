import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Product } from "@/payload-types";
import { getCategories, getSettings, getSolution, getSolutions } from "@/lib/cms/queries";
import { mediaUrl } from "@/lib/media";
import { SOLUTION_SCENE } from "@/lib/scenes";
import { PageHero } from "@/components/PageHero";
import { ProductCard } from "@/components/ProductCard";
import { EnquiryForm } from "@/components/EnquiryForm";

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
      <PageHero image={SOLUTION_SCENE[s.slug] ?? img} eyebrow={s.title} title={s.headline} text={s.intro} crumbs={[{ name: "Solutions", path: `/solutions/${s.slug}` }, { name: s.menuLabel || s.title, path: `/solutions/${s.slug}` }]} />
      {s.benefits?.length ? (
        <section className="container-lux pb-24">
          <ul className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
            {s.benefits.map((b) => (
              <li key={b.id} className="border-t border-ink pt-5">
                <h2 className="font-display text-[30px] font-[450] leading-[1.05] sm:text-[38px]">{b.title}</h2>
                <p className="mt-3 max-w-[44ch] text-[17px] text-smoke">{b.text}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {products.length ? (
        <section className="container-lux pb-24">
          <h2 className="font-display text-[38px] font-[430] leading-[1.02] tracking-[-0.01em] sm:text-[52px]">Recommended</h2>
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
            <h2 className="mt-1 font-display text-[38px] font-[430] leading-[1.02] tracking-[-0.01em] sm:text-[52px]">{s.ctaText || "Get in touch"}</h2>
            <p className="mt-5 max-w-md text-smoke">Share a few details and our team will call you back with recommendations and pricing.</p>
          </div>
          <div className="rounded-[var(--radius-card)] bg-white p-6 sm:p-10">
            <EnquiryForm kind={slug === "installers" ? "partner" : "quote"} defaultCustomerType={CUSTOMER_FOR[slug]} companyField={slug !== "homes"} submitLabel={s.ctaText || "Send"} />
          </div>
        </div>
      </section>
    </>
  );
}
