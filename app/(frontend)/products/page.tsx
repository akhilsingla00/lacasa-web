import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCategories, getProducts, getSettings } from "@/lib/cms/queries";
import { mediaUrl } from "@/lib/media";
import { PageHero } from "@/components/PageHero";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { toGridItems } from "@/components/catalog/gridItems";
import { CtaBand } from "@/components/CtaBand";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "All products",
  description: "Smart door locks, glass door locks, hotel locks, Elite Series touch panels, motorised curtains, video doorbells and sensors by LACASA.",
  alternates: { canonical: "/products" },
};

export default async function ProductsPage() {
  const [settings, categories, products] = await Promise.all([getSettings(), getCategories(), getProducts()]);
  return (
    <>
      <PageHero eyebrow="The collection" title="Every LACASA product, in one place." crumbs={[{ name: "Products", path: "/products" }]}>
        <div className="mt-10 flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none]">
          {categories.map((c) => {
            const img = mediaUrl(c.image, "card");
            return (
              <Link key={c.id} href={`/products/${c.slug}`} className="on-stone group flex shrink-0 items-center gap-3 rounded-full bg-stone py-1.5 pl-1.5 pr-5 text-sm transition hover:bg-sand">
                <span className="relative size-10 overflow-hidden rounded-full bg-white">
                  {img ? <Image src={img} alt="" fill sizes="40px" className="product-shot object-contain p-1" /> : null}
                </span>
                {c.name}
              </Link>
            );
          })}
        </div>
      </PageHero>
      <section className="container-lux pb-10">
        <ProductGrid items={toGridItems(products, settings, categories)} filters compare />
      </section>
      <CtaBand settings={settings} title="Not sure which one is right?" text="Send us a photo of your door or tell us about your room. We'll recommend the right product and share the best price." />
    </>
  );
}
