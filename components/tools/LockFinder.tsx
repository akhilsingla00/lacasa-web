"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, DoorClosed, DoorOpen, Hotel, PanelsTopLeft, RotateCcw, Shield, Sofa } from "lucide-react";
import type { ProductLite } from "@/lib/productLite";
import { formatINR, unlockLabel } from "@/lib/catalog";
import { whatsappUrl } from "@/lib/contact";
import { compareList } from "@/lib/localList";
import { useQuote } from "@/components/QuoteProvider";
import { UnlockIcon } from "@/components/UnlockIcons";
import { WhatsAppGlyph } from "@/components/ContactBar";

type Answers = { door?: string; unlock: string[]; app?: string; budget?: string };

const DOORS = [
  { value: "wooden", label: "Main wooden door", icon: DoorClosed },
  { value: "metal", label: "Metal / safety door", icon: Shield },
  { value: "glass", label: "Frameless glass door", icon: PanelsTopLeft },
  { value: "sliding", label: "Sliding glass door", icon: DoorOpen },
  { value: "interior", label: "Bedroom, cabin or office", icon: Sofa },
  { value: "hotel", label: "Hotel or PG room", icon: Hotel },
];
const UNLOCKS = ["face", "fingerprint", "pin", "rfid", "wifi-app", "video-call"];
const APPS = [
  { value: "wifi", label: "Yes, from anywhere", text: "Unlock for guests and get alerts over Wi-Fi, even when you're away." },
  { value: "bluetooth", label: "Only when I'm nearby", text: "Bluetooth from your phone at the door is enough." },
  { value: "none", label: "No app, keep it simple", text: "Fingerprint, PIN and card work without any phone." },
];
const BUDGETS = [
  { value: "0-12000", label: "Under ₹12,000" },
  { value: "12000-20000", label: "₹12,000 – ₹20,000" },
  { value: "20000-999999", label: "Above ₹20,000" },
  { value: "", label: "Show me the best, whatever the price" },
];

function score(p: ProductLite, a: Answers) {
  let s = 0;
  const reasons: string[] = [];
  if (a.door) {
    if (p.doors.includes(a.door)) {
      s += 10;
      reasons.push(`Made for ${DOORS.find((d) => d.value === a.door)?.label.toLowerCase()}s`);
    } else s -= 20;
  }
  for (const m of a.unlock) {
    if (p.unlock.includes(m)) {
      s += 4;
      reasons.push(unlockLabel(m));
    } else s -= 3;
  }
  if (a.app === "wifi") s += p.connectivity === "wifi" ? 5 : p.connectivity === "wifi-optional" ? 3 : p.connectivity === "bluetooth" ? -2 : -5;
  if (a.app === "bluetooth") s += p.connectivity === "bluetooth" || p.connectivity === "wifi" || p.connectivity === "wifi-optional" ? 3 : -2;
  if (a.app === "none") s += p.connectivity === "none" ? 3 : 0;
  if (a.app === "wifi" && p.connectivity === "wifi") reasons.push("Control from anywhere");
  if (a.budget && p.price) {
    const [lo, hi] = a.budget.split("-").map(Number);
    if (p.price >= lo && p.price <= hi) {
      s += 4;
      reasons.push("Fits your budget");
    } else s -= p.price > hi ? 4 : 1;
  }
  s += p.unlock.length * 0.2; // tie-break toward the more capable lock
  return { s, reasons };
}

const EASE = [0.28, 0.11, 0.32, 1] as const;

export function LockFinder({ locks, whatsapp }: { locks: ProductLite[]; whatsapp: string }) {
  const anyPrices = locks.some((l) => l.price);
  const steps = anyPrices ? 4 : 3;
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>({ unlock: [] });
  const { add, has } = useQuote();

  const results = useMemo(() => {
    const ranked = locks.map((p) => ({ p, ...score(p, a) })).sort((x, y) => y.s - x.s);
    const best = ranked[0]?.s ?? 1;
    return ranked.slice(0, 3).map((r) => ({ ...r, match: Math.max(55, Math.min(99, Math.round((r.s / Math.max(best, 1)) * 96))) }));
  }, [locks, a]);

  const done = step >= steps;
  const next = () => setStep((s) => s + 1);
  const choice = (on: boolean) =>
    `group flex w-full items-center gap-4 rounded-2xl p-5 text-left ring-1 ring-inset transition ${on ? "bg-ink text-white ring-ink" : "bg-white ring-line hover:ring-ink"}`;

  const waText = `Hi LACASA, I used the lock finder on your website.\nDoor: ${DOORS.find((d) => d.value === a.door)?.label ?? "-"}\nUnlock with: ${a.unlock.map(unlockLabel).join(", ") || "-"}\nApp: ${APPS.find((x) => x.value === a.app)?.label ?? "-"}\nSuggested: ${results.map((r) => r.p.model || r.p.name).join(", ")}\nPlease advise.`;

  return (
    <section className="container-lux pb-24 pt-8 sm:pt-12">
      <div className="mx-auto max-w-[820px]">
        <p className="eyebrow">Lock finder</p>
        <h1 className="mt-2 font-display text-[46px] font-[430] leading-[1.02] tracking-[-0.01em] sm:text-[68px]">{done ? "Your best matches." : "Find your lock in 30 seconds."}</h1>

        {/* Progress */}
        <div className="mt-8 flex gap-1.5" aria-hidden>
          {Array.from({ length: steps }).map((_, i) => (
            <span key={i} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i < step || done ? "bg-ink" : i === step ? "bg-accent" : "bg-sand"}`} />
          ))}
        </div>
        <p className="mt-3 text-[13px] text-smoke">{done ? "Based on your answers" : `Question ${step + 1} of ${steps}`}</p>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3, ease: EASE }} className="mt-8">
            {step === 0 ? (
              <fieldset>
                <legend className="text-[24px] font-semibold tracking-[-0.02em] sm:text-[28px]">Which door is it for?</legend>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {DOORS.map(({ value, label, icon: Icon }) => (
                    <button key={value} type="button" className={choice(a.door === value)} onClick={() => { setA({ ...a, door: value }); next(); }}>
                      <Icon className="size-7 shrink-0" strokeWidth={1.3} />
                      <span className="text-[17px] font-medium">{label}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : null}

            {step === 1 ? (
              <fieldset>
                <legend className="text-[24px] font-semibold tracking-[-0.02em] sm:text-[28px]">How would you like to open it?</legend>
                <p className="mt-1 text-smoke">Pick as many as you like.</p>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {UNLOCKS.map((m) => {
                    const on = a.unlock.includes(m);
                    return (
                      <button
                        key={m}
                        type="button"
                        aria-pressed={on}
                        className={`relative flex flex-col items-start gap-6 rounded-2xl p-5 text-left ring-1 ring-inset transition ${on ? "bg-ink text-white ring-ink" : "bg-white ring-line hover:ring-ink"}`}
                        onClick={() => setA({ ...a, unlock: on ? a.unlock.filter((x) => x !== m) : [...a.unlock, m] })}
                      >
                        <UnlockIcon method={m} className="size-7" />
                        <span className="text-[15px] font-medium leading-tight">{unlockLabel(m)}</span>
                        {on ? <Check className="absolute right-4 top-4 size-4" strokeWidth={2.4} /> : null}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ) : null}

            {step === 2 ? (
              <fieldset>
                <legend className="text-[24px] font-semibold tracking-[-0.02em] sm:text-[28px]">Do you want to control it from your phone?</legend>
                <div className="mt-6 grid gap-3">
                  {APPS.map((o) => (
                    <button key={o.value} type="button" className={choice(a.app === o.value)} onClick={() => { setA({ ...a, app: o.value }); next(); }}>
                      <span>
                        <span className="block text-[17px] font-medium">{o.label}</span>
                        <span className={`mt-0.5 block text-[14px] ${a.app === o.value ? "text-white/70" : "text-smoke"}`}>{o.text}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : null}

            {step === 3 && anyPrices ? (
              <fieldset>
                <legend className="text-[24px] font-semibold tracking-[-0.02em] sm:text-[28px]">What budget do you have in mind?</legend>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {BUDGETS.map((o) => (
                    <button key={o.label} type="button" className={choice(a.budget === o.value)} onClick={() => { setA({ ...a, budget: o.value }); next(); }}>
                      <span className="text-[17px] font-medium">{o.label}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : null}

            {done ? (
              <div>
                <ol className="grid gap-4">
                  {results.map(({ p, reasons, match }, i) => (
                    <li key={p.id} className={`grid items-center gap-6 rounded-[var(--radius-card)] p-5 sm:grid-cols-[180px_1fr] sm:p-6 ${i === 0 ? "bg-night-tile text-white" : "bg-stone"}`}>
                      <div className={`relative aspect-square w-full max-w-[180px] justify-self-center rounded-2xl ${i === 0 ? "bg-white/5" : "bg-white"}`}>
                        {p.image ? <Image src={p.image} alt={p.name} fill sizes="180px" className="object-contain p-3" /> : null}
                      </div>
                      <div>
                        <p className={`text-[13px] font-semibold ${i === 0 ? "text-accent-light" : "text-accent"}`}>{i === 0 ? `Best match · ${match}%` : `${match}% match`}</p>
                        <h2 className="mt-1 font-display text-[34px] font-[430] leading-[1.02] tracking-[-0.01em] sm:text-[42px]">{p.model || p.name}</h2>
                        <p className={`text-[15px] ${i === 0 ? "text-white/70" : "text-smoke"}`}>{p.tagline ?? p.name}</p>
                        {reasons.length ? (
                          <ul className="mt-4 flex flex-wrap gap-2">
                            {reasons.slice(0, 5).map((r) => (
                              <li key={r} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] ${i === 0 ? "bg-white/10" : "bg-white"}`}>
                                <Check className="size-3.5" strokeWidth={2.4} /> {r}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                        <div className="mt-5 flex flex-wrap items-center gap-3">
                          <Link href={p.href} className={i === 0 ? "btn-light" : "btn-dark"}>
                            View {p.model || "product"}
                          </Link>
                          <button
                            type="button"
                            onClick={() => add({ id: p.id, slug: p.slug, name: p.name, model: p.model, image: p.image, href: p.href })}
                            className={i === 0 ? "btn-outline-light" : "btn-outline"}
                          >
                            {has(p.id) ? "In quote list" : "Add to quote"}
                          </button>
                          {p.price ? <span className={`text-[15px] ${i === 0 ? "text-white/70" : "text-smoke"}`}>{formatINR(p.price)}</span> : null}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a href={whatsappUrl(whatsapp, waText)} target="_blank" rel="noopener noreferrer" className="btn bg-whatsapp text-white hover:brightness-110">
                    <WhatsAppGlyph className="size-4" /> Send my answers to an expert
                  </a>
                  <Link
                    href={`/compare?p=${results.map((r) => r.p.slug).join(",")}`}
                    onClick={() => compareList.set(results.map((r) => r.p.slug))}
                    className="btn-ghost"
                  >
                    Compare these {results.length}
                  </Link>
                  <button type="button" onClick={() => { setA({ unlock: [] }); setStep(0); }} className="btn text-accent hover:underline">
                    <RotateCcw className="size-4" strokeWidth={1.6} /> Start again
                  </button>
                </div>
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>

        {!done ? (
          <div className="mt-10 flex items-center justify-between border-t border-line pt-6">
            <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="btn text-ink disabled:opacity-30">
              <ArrowLeft className="size-4" strokeWidth={1.6} /> Back
            </button>
            {step === 1 ? (
              <button type="button" onClick={next} className="btn-dark">
                {a.unlock.length ? "Next" : "Skip"} <ArrowRight className="size-4" strokeWidth={1.6} />
              </button>
            ) : (
              <button type="button" onClick={next} className="btn text-smoke hover:text-ink">
                Skip <ArrowRight className="size-4" strokeWidth={1.6} />
              </button>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}
