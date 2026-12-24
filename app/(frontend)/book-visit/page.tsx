import type { Metadata } from "next";
import { CalendarCheck, Ruler, ShieldCheck } from "lucide-react";
import { SCENES } from "@/lib/scenes";
import { PageHero } from "@/components/PageHero";
import { EnquiryForm } from "@/components/EnquiryForm";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Book a home visit or demo",
  description: "Book a visit from the LACASA team. We check your doors and switchboards, show you the products and share an exact quote with installation.",
  alternates: { canonical: "/book-visit" },
};

const STEPS = [
  { icon: CalendarCheck, title: "Pick a time", text: "Choose a day and time that suits you. We call to confirm." },
  { icon: Ruler, title: "We check your home", text: "Door thickness, wiring and switchboards, so everything fits first time." },
  { icon: ShieldCheck, title: "Get an exact quote", text: "Products, installation and timeline in writing. No obligation." },
];

export default function BookVisitPage() {
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <PageHero image={SCENES.evening} title="Book a home visit." text="See LACASA products in person and get an exact quote for your home, office or project." crumbs={[{ name: "Book a visit", path: "/book-visit" }]} />
      <section className="container-lux grid gap-12 pb-24 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <ol className="space-y-8">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="flex gap-5">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-stone">
                <Icon className="size-5 text-ink" strokeWidth={1.5} />
              </span>
              <div>
                <p className="text-[13px] text-smoke">Step {i + 1}</p>
                <p className="text-[21px] font-semibold tracking-[-0.02em]">{title}</p>
                <p className="mt-1 text-smoke">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="rounded-[var(--radius-card)] bg-stone p-6 sm:p-10">
          <EnquiryForm
            kind="visit"
            submitLabel="Request my visit"
            messageLabel="What would you like to automate?"
            messagePlaceholder="e.g. main door lock, touch panels in 3 rooms, curtains in the living room"
            extra={
              <>
                <label className="grid gap-1.5 text-sm">
                  <span className="text-smoke">Preferred date</span>
                  <input name="preferredDate" type="date" min={today} className="input-lux" />
                </label>
                <label className="grid gap-1.5 text-sm">
                  <span className="text-smoke">Preferred time</span>
                  <select name="timeSlot" defaultValue="" className="input-lux">
                    <option value="">Any time</option>
                    <option>Morning (10 am – 1 pm)</option>
                    <option>Afternoon (1 pm – 4 pm)</option>
                    <option>Evening (4 pm – 7 pm)</option>
                  </select>
                </label>
                <label className="grid gap-1.5 text-sm sm:col-span-2">
                  <span className="text-smoke">Address or area</span>
                  <input name="address" autoComplete="street-address" className="input-lux" placeholder="Sector / locality, city" />
                </label>
              </>
            }
          />
        </div>
      </section>
    </>
  );
}
