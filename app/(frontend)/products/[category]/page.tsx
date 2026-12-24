import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategories, getCategory, getProducts, getSettings } from "@/lib/cms/queries";
import { mediaUrl } from "@/lib/media";
import { CATEGORY_SCENE } from "@/lib/scenes";
import { PageHero } from "@/components/PageHero";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { toGridItems } from "@/components/catalog/gridItems";
import { CtaBand } from "@/components/CtaBand";
import { Faqs } from "@/components/Faqs";

export const revalidate = 300;

type Args = { params: Promise<{ category: string }> };

export async function generateStaticParams() {
  const cats = await getCategories();
  return cats.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { category } = await params;
  const c = await getCategory(category);
  if (!c) return {};
  const image = mediaUrl(c.seo?.image ?? c.image, "large");
  return {
    title: c.seo?.title || `${c.name} | Prices & features`,
    description: c.seo?.description || c.description || c.tagline || undefined,
    alternates: { canonical: `/products/${c.slug}` },
    openGraph: image ? { images: [image] } : undefined,
  };
}

const LOCK_CATEGORIES = ["smart-door-locks", "glass-door-locks", "hotel-door-locks"];

export default async function CategoryPage({ params }: Args) {
  const { category } = await params;
  const c = await getCategory(category);
  if (!c) notFound();
  const [settings, categories, products] = await Promise.all([getSettings(), getCategories(), getProducts(String(c.id))]);
  const isLock = LOCK_CATEGORIES.includes(c.slug);
  return (
    <>
      <PageHero image={mediaUrl(c.heroImage, "original") ?? CATEGORY_SCENE[c.slug]} eyebrow={c.tagline ?? "Collection"} title={c.name} text={c.description || c.tagline} crumbs={[{ name: "Products", path: "/products" }, { name: c.name, path: `/products/${c.slug}` }]} />
      <section className="container-lux pb-10">
        <ProductGrid items={toGridItems(products, settings, categories)} filters={isLock && products.length > 3} compare={isLock && products.length > 1} />
      </section>
      {c.faqs?.length ? (
        <section className="container-lux py-16">
          <Faqs faqs={c.faqs} />
        </section>
      ) : null}
      <CtaBand settings={settings} />
    </>
  );
}
