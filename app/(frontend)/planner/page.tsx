import type { Metadata } from "next";
import { getCategories, getProducts, getSettings } from "@/lib/cms/queries";
import { toLite } from "@/lib/productLite";
import { PageHero } from "@/components/PageHero";
import { SmartHomePlanner } from "@/components/tools/SmartHomePlanner";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Smart home planner",
  description: "Plan your smart home room by room: locks, touch panels, curtains, doorbells and sensors. See an estimate and send the plan to LACASA for a quote.",
  alternates: { canonical: "/planner" },
};

export default async function PlannerPage() {
  const [settings, categories, products] = await Promise.all([getSettings(), getCategories(), getProducts()]);
  return (
    <>
      <PageHero
        title="Plan your smart home."
        text="Pick your home, adjust what you need, and see an estimate as you go. Send the plan to us and we'll confirm the final quote with installation."
        crumbs={[{ name: "Smart home planner", path: "/planner" }]}
      />
      <section className="container-lux pb-24">
        <SmartHomePlanner catalog={products.map((p) => toLite(p, settings, categories))} whatsapp={settings.whatsapp} />
      </section>
    </>
  );
}
