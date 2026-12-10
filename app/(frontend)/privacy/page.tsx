import type { Metadata } from "next";
import { getSettings } from "@/lib/cms/queries";
import { PageHero } from "@/components/PageHero";

export const revalidate = 300;
export const metadata: Metadata = { title: "Privacy policy", alternates: { canonical: "/privacy" } };

export default async function PrivacyPage() {
  const s = await getSettings();
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy policy" crumbs={[{ name: "Privacy", path: "/privacy" }]} />
      <section className="container-lux max-w-3xl space-y-5 pb-24 leading-relaxed text-charcoal/85">
        <p>When you send an enquiry, request a quote or apply as a partner, we collect the details you enter (such as name, phone, email, city and message) and the products you list. We use them only to respond to you, prepare quotes, arrange installation and provide support.</p>
        <p>We don&apos;t sell your information. It is stored securely with our hosting and database providers and shared only with LACASA staff and, where needed, the authorised installer or dealer who will serve you.</p>
        <p>If analytics are enabled, we use cookies from Google Analytics and/or Meta to understand how the site is used and to measure advertising. You can block these in your browser settings.</p>
        <p>To see, correct or delete your information, write to <a className="underline" href={`mailto:${s.email}`}>{s.email}</a>.</p>
        {s.legalName ? <p className="text-sm text-smoke">{s.legalName}{s.address ? `, ${s.address}` : ""}</p> : null}
      </section>
    </>
  );
}
