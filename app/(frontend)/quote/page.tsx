import type { Metadata } from "next";
import { getSettings } from "@/lib/cms/queries";
import { siteUrl } from "@/lib/contact";
import { PageHero } from "@/components/PageHero";
import { QuoteList } from "@/components/QuoteList";

export const revalidate = 300;
export const metadata: Metadata = { title: "Get a quote", description: "Request a quote for LACASA smart locks, touch panels and home automation.", alternates: { canonical: "/quote" } };

export default async function QuotePage() {
  const settings = await getSettings();
  return (
    <>
      <PageHero eyebrow="Quote list" title="Get your best price." text="Add the products you like, tell us a little about your project, and we'll send prices with installation." crumbs={[{ name: "Quote", path: "/quote" }]} />
      <section className="container-lux pb-24">
        <QuoteList whatsapp={settings.whatsapp} siteUrl={siteUrl()} />
      </section>
    </>
  );
}
