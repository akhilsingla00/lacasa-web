import type { Metadata } from "next";
import { getCategories, getProducts, getSettings } from "@/lib/cms/queries";
import { toLite } from "@/lib/productLite";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { LockFinder } from "@/components/tools/LockFinder";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Find the right smart lock",
  description: "Answer four quick questions about your door and how you like to unlock it. We'll suggest the LACASA smart lock that fits best.",
  alternates: { canonical: "/lock-finder" },
};

export default async function LockFinderPage() {
  const [settings, categories, products] = await Promise.all([getSettings(), getCategories(), getProducts()]);
  const locks = products.filter((p) => p.unlockMethods?.length && p.doorTypes?.length).map((p) => toLite(p, settings, categories));
  return (
    <>
      <div className="container-lux pt-6">
        <Breadcrumbs items={[{ name: "Lock finder", path: "/lock-finder" }]} />
      </div>
      <LockFinder locks={locks} whatsapp={settings.whatsapp} />
    </>
  );
}
