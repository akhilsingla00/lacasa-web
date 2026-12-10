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
  const rank = (p: (typeof products)[number]) => categories.findIndex((c) => c.id === (typeof p.category === "object" ? p.category?.id : p.category));
  const byCategory = [...products].sort((a, b) => rank(a) - rank(b));
  return (
    <>
      <PageHero title="Products." text="Smart locks, glass touch panels, curtains and sensors. Find the one for your door, wall or window." crumbs={[{ name: "Products", path: "/products" }]}>
        <nav aria-label="Categories" className="no-scrollbar -mx-5 mt-12 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0">
          {categories.map((c) => {
            const img = mediaUrl(c.image, "card");
            return (
              <Link key={c.id} href={`/products/${c.slug}`} className="group flex w-[112px] shrink-0 flex-col items-center text-center">
                <span className="relative block size-[88px]">
                  {img ? <Image src={img} alt="" fill sizes="88px" className="object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105" /> : null}
                </span>
                <span className="mt-2 text-[14px] font-semibold leading-tight text-ink/90 group-hover:text-accent">{c.name}</span>
              </Link>
            );
          })}
        </nav>
      </PageHero>
      <section className="container-lux pb-10">
        <ProductGrid items={toGridItems(byCategory, settings, categories)} filters compare />
      </section>
      <CtaBand settings={settings} title="Not sure which one is right?" text="Send us a photo of your door or tell us about your room. We'll recommend the right product and share the best price." />
    </>
  );
}
