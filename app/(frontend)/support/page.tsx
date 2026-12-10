import type { Metadata } from "next";
import { Download, PlayCircle, ShieldCheck, Wrench } from "lucide-react";
import { getSettings } from "@/lib/cms/queries";
import { mediaUrl } from "@/lib/media";
import { whatsappUrl } from "@/lib/contact";
import { PageHero } from "@/components/PageHero";
import { Faqs } from "@/components/Faqs";

export const revalidate = 300;
export const metadata: Metadata = { title: "Support & warranty", description: "Installation help, warranty and product support for LACASA smart locks and home automation.", alternates: { canonical: "/support" } };

const FAQS = [
  { question: "How do I claim warranty?", answer: "Message us on WhatsApp with your invoice and a short video of the issue. Our support team will guide you or arrange a technician visit." },
  { question: "My lock's battery is flat and I'm locked out.", answer: "Connect any power bank to the USB emergency port under the lock's keypad, then unlock as usual. You can also use the mechanical key." },
  { question: "Which app do LACASA smart products use?", answer: "Our Wi-Fi and Bluetooth products pair with the LACASA-supported smart home app shown in the product manual. Our team helps you set it up at installation." },
  { question: "Can I add products later?", answer: "Yes. LACASA products work together in one app, so you can start with a lock and add panels, curtains and sensors whenever you like." },
];

export default async function SupportPage() {
  const s = await getSettings();
  const catalog = mediaUrl(s.catalog, "original");
  const cards = [
    { icon: Wrench, title: "Installation help", text: "Talk to a technician on WhatsApp.", href: whatsappUrl(s.whatsapp, "Hi LACASA, I need help with installation."), cta: "Chat now" },
    { icon: ShieldCheck, title: "Warranty claims", text: "Share your invoice and the issue.", href: whatsappUrl(s.whatsapp, "Hi LACASA, I'd like to raise a warranty request."), cta: "Raise a request" },
    { icon: PlayCircle, title: "How-to videos", text: "Setup and usage videos on YouTube.", href: s.youtube ?? "#", cta: "Watch" },
    ...(catalog ? [{ icon: Download, title: "Catalog", text: "Full product catalog (PDF).", href: catalog, cta: "Download" }] : []),
  ];
  return (
    <>
      <PageHero eyebrow="Support" title="We're here after the sale, too." crumbs={[{ name: "Support", path: "/support" }]} />
      <section className="container-lux pb-20">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ icon: Icon, title, text, href, cta }) => (
            <a key={title} href={href} target="_blank" rel="noopener noreferrer" className="card-lux group flex flex-col p-8 transition hover:ring-bronze/40">
              <Icon className="size-7 text-bronze" strokeWidth={1.3} />
              <h3 className="mt-8 text-lg font-medium">{title}</h3>
              <p className="mt-2 flex-1 text-sm text-smoke">{text}</p>
              <span className="link-lux mt-6 w-fit">{cta}</span>
            </a>
          ))}
        </div>
      </section>
      <section className="container-lux pb-24">
        <Faqs faqs={FAQS} title="Help & answers." />
      </section>
    </>
  );
}
