import type { Metadata } from "next";
import { BadgePercent, GraduationCap, Megaphone, Users } from "lucide-react";
import { SCENES } from "@/lib/scenes";
import { PageHero } from "@/components/PageHero";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Reveal } from "@/components/Reveal";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Become a dealer or installer partner",
  description: "Join the LACASA partner network: dealer pricing, training, marketing support and customer leads for smart locks and home automation.",
  alternates: { canonical: "/partners" },
};

const PERKS = [
  { icon: BadgePercent, title: "Partner pricing", text: "Healthy margins across smart locks, touch panels, curtains and sensors." },
  { icon: GraduationCap, title: "Training", text: "Hands-on product and installation training from our technical team." },
  { icon: Users, title: "Leads near you", text: "Enquiries from customers in your city are passed to you." },
  { icon: Megaphone, title: "Marketing kit", text: "Catalogs, photos, videos and display material for your shop and socials." },
];

export default function PartnersPage() {
  return (
    <>
      <PageHero image={SCENES.lock} eyebrow="Partner programme" title="Grow with LACASA." text="For electricians, installers, interior designers, dealers and retailers across India." crumbs={[{ name: "Partners", path: "/partners" }]} />
      <section className="container-lux pb-20">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PERKS.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.06}>
              <div className="card-lux h-full p-8">
                <Icon className="size-7 text-accent" strokeWidth={1.3} />
                <h3 className="mt-8 text-lg font-medium">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-smoke">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="bg-stone">
        <div className="container-lux grid gap-12 py-24 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="eyebrow">Apply</p>
            <h2 className="mt-1 font-display text-[38px] font-[430] leading-[1.02] tracking-[-0.01em] sm:text-[52px]">Tell us about your business.</h2>
            <p className="mt-5 max-w-md text-smoke">We review every application and call you within two working days.</p>
          </div>
          <div className="rounded-[var(--radius-card)] bg-stone p-6 sm:p-10">
            <EnquiryForm kind="partner" defaultCustomerType="installer" companyField submitLabel="Apply now" />
          </div>
        </div>
      </section>
    </>
  );
}
