import type { Metadata } from "next";
import { getCategories, getProducts, getSettings } from "@/lib/cms/queries";
import { toLite } from "@/lib/productLite";
import { PageHero } from "@/components/PageHero";
import { CompareView } from "@/components/compare/CompareView";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Compare products",
  description: "Compare LACASA smart door locks and smart home products side by side: ways to unlock, door types, app, power, specifications and price.",
  alternates: { canonical: "/compare" },
};

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const [{ p }, settings, categories, products] = await Promise.all([searchParams, getSettings(), getCategories(), getProducts()]);
  const catalog = products.map((x) => toLite(x, settings, categories));
  const initial = (p ?? "").split(",").map((s) => s.trim()).filter((s) => catalog.some((c) => c.slug === s)).slice(0, 4);

  return (
    <>
      <PageHero title="Compare, side by side." text="Pick up to four products. Shared features are easy to skip: turn on “Only differences”." crumbs={[{ name: "Compare", path: "/compare" }]} />
      <section className="container-lux pb-24">
        <CompareView catalog={catalog} initial={initial} whatsapp={settings.whatsapp} />
      </section>
    </>
  );
}
