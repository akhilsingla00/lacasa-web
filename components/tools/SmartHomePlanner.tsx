"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Building2, Home, Hotel, Minus, Plus, Warehouse } from "lucide-react";
import type { ProductLite } from "@/lib/productLite";
import { formatINR } from "@/lib/catalog";
import { whatsappUrl } from "@/lib/contact";
import { useQuote } from "@/components/QuoteProvider";
import { WhatsAppGlyph } from "@/components/ContactBar";

/**
 * Each line of the plan picks its products from a category, so new products added in the admin
 * show up here on their own. A line with `each` gets one row per product in that category.
 */
type Line = { key: string; label: string; hint: string; category: string; filter?: (p: ProductLite) => boolean; each?: boolean };

const LINES: Line[] = [
  { key: "main", label: "Main door lock", hint: "Your front door", category: "smart-door-locks", filter: (p) => p.doors.some((d) => d === "wooden" || d === "metal") },
  { key: "rooms", label: "Bedroom & cabin locks", hint: "Interior doors", category: "smart-door-locks", filter: (p) => p.doors.includes("interior") },
  { key: "glass", label: "Glass door locks", hint: "Frameless or sliding glass", category: "glass-door-locks" },
  { key: "doorbell", label: "Video doorbell", hint: "See every visitor", category: "video-doorbells" },
  { key: "panels", label: "Touch panels", hint: "One per switchboard", category: "touch-panels" },
  { key: "curtains", label: "Motorised curtains", hint: "One per window", category: "motorized-curtains" },
  { key: "hotel", label: "Hotel card locks", hint: "One per room", category: "hotel-door-locks" },
  { key: "extras", label: "", hint: "", category: "sensors-smart-plugs", each: true },
];

const PRESETS = [
  { key: "apartment", label: "2 BHK apartment", icon: Building2, qty: { main: 1, rooms: 0, glass: 0, doorbell: 1, panels: 6, curtains: 2, hotel: 0, extras: 1 } },
  { key: "home", label: "3–4 BHK home", icon: Home, qty: { main: 1, rooms: 2, glass: 0, doorbell: 1, panels: 10, curtains: 4, hotel: 0, extras: 2 } },
  { key: "villa", label: "Villa / kothi", icon: Warehouse, qty: { main: 1, rooms: 4, glass: 1, doorbell: 1, panels: 18, curtains: 8, hotel: 0, extras: 3 } },
  { key: "hotel", label: "Hotel / PG (10 rooms)", icon: Hotel, qty: { main: 1, rooms: 0, glass: 1, doorbell: 0, panels: 0, curtains: 0, hotel: 10, extras: 0 } },
] as const;

type Row = { id: string; label: string; hint: string; options: ProductLite[] };

export function SmartHomePlanner({ catalog, whatsapp }: { catalog: ProductLite[]; whatsapp: string }) {
  const router = useRouter();
  const { add } = useQuote();

  const rows = useMemo<Row[]>(() => {
    const out: Row[] = [];
    for (const l of LINES) {
      const inCat = catalog.filter((p) => p.categorySlug === l.category && (!l.filter || l.filter(p)));
      if (!inCat.length) continue;
      if (l.each) for (const p of inCat) out.push({ id: `${l.key}:${p.slug}`, label: p.model ? `${p.name}` : p.name, hint: p.tagline ?? p.category, options: [p] });
      else out.push({ id: l.key, label: l.label, hint: l.hint, options: inCat });
    }
    return out;
  }, [catalog]);

  const [preset, setPreset] = useState<string>("home");
  const presetQty = (key: string, id: string) => {
    const p = PRESETS.find((x) => x.key === key);
    const base = id.split(":")[0] as keyof (typeof PRESETS)[number]["qty"];
    return p?.qty[base] ?? 0;
  };
  const [qty, setQty] = useState<Record<string, number>>(() => Object.fromEntries(rows.map((r) => [r.id, presetQty("home", r.id)])));
  const [pick, setPick] = useState<Record<string, string>>(() => Object.fromEntries(rows.map((r) => [r.id, r.options[0].slug])));

  const applyPreset = (key: string) => {
    setPreset(key);
    setQty(Object.fromEntries(rows.map((r) => [r.id, presetQty(key, r.id)])));
  };

  const lines = rows
    .map((r) => ({ r, q: qty[r.id] ?? 0, p: r.options.find((o) => o.slug === pick[r.id]) ?? r.options[0] }))
    .filter((l) => l.q > 0);
  const total = lines.reduce((n, l) => n + (l.p.price ?? 0) * l.q, 0);
  const onRequest = lines.filter((l) => !l.p.price).length;
  const devices = lines.reduce((n, l) => n + l.q, 0);

  const presetLabel = PRESETS.find((p) => p.key === preset)?.label ?? "My home";
  const waText = `Hi LACASA, here's my smart home plan (${presetLabel}):\n${lines.map((l) => `• ${l.q} × ${l.p.model ? `${l.p.model} ` : ""}${l.p.name.replace(l.p.model ?? "", "").trim()}`).join("\n")}\nPlease share a quote with installation.`;

  const addAll = () => {
    for (const l of lines) add({ id: l.p.id, slug: l.p.slug, name: l.p.name, model: l.p.model, image: l.p.image, href: l.p.href }, l.q);
    router.push("/quote");
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_360px] lg:gap-12">
      <div>
        <fieldset>
          <legend className="text-[15px] font-semibold">Start from</legend>
          <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {PRESETS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                aria-pressed={preset === key}
                onClick={() => applyPreset(key)}
                className={`flex flex-col items-start gap-5 rounded-2xl p-4 text-left ring-1 ring-inset transition ${preset === key ? "bg-ink text-white ring-ink" : "bg-white ring-line hover:ring-ink"}`}
              >
                <Icon className="size-6" strokeWidth={1.3} />
                <span className="text-[15px] font-medium leading-tight">{label}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <ul className="mt-10 divide-y divide-line border-y border-line">
          {rows.map((r) => {
            const q = qty[r.id] ?? 0;
            const p = r.options.find((o) => o.slug === pick[r.id]) ?? r.options[0];
            return (
              <li key={r.id} className={`grid grid-cols-[56px_1fr_auto] items-center gap-4 py-4 transition-opacity ${q ? "" : "opacity-60"}`}>
                <span className="relative size-14 overflow-hidden rounded-xl bg-stone">
                  {p.image ? <Image src={p.image} alt="" fill sizes="56px" className="object-contain p-1 mix-blend-multiply" /> : null}
                </span>
                <div className="min-w-0">
                  <p className="text-[17px] font-semibold leading-tight">{r.label}</p>
                  {r.options.length > 1 ? (
                    <select
                      aria-label={`Model for ${r.label}`}
                      value={p.slug}
                      onChange={(e) => setPick({ ...pick, [r.id]: e.target.value })}
                      className="mt-1 max-w-full truncate rounded-lg bg-transparent py-0.5 pr-6 text-[14px] text-accent outline-none hover:underline"
                    >
                      {r.options.map((o) => (
                        <option key={o.slug} value={o.slug}>
                          {o.model ? `${o.model} · ` : ""}
                          {o.price ? formatINR(o.price) : "Price on request"}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className="mt-0.5 truncate text-[14px] text-smoke">{r.hint}</p>
                  )}
                </div>
                <div className="flex items-center gap-1 rounded-full bg-stone p-1">
                  <button type="button" onClick={() => setQty({ ...qty, [r.id]: Math.max(0, q - 1) })} className="grid size-8 place-items-center rounded-full hover:bg-white disabled:opacity-30" disabled={!q} aria-label={`Fewer ${r.label}`}>
                    <Minus className="size-4" />
                  </button>
                  <span className="w-7 text-center text-[15px] font-semibold tabular-nums" aria-live="polite">{q}</span>
                  <button type="button" onClick={() => setQty({ ...qty, [r.id]: Math.min(99, q + 1) })} className="grid size-8 place-items-center rounded-full hover:bg-white" aria-label={`More ${r.label}`}>
                    <Plus className="size-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-[var(--radius-card)] bg-night-tile p-7 text-white">
          <p className="text-[13px] font-semibold text-white/60">Your plan · {presetLabel}</p>
          <p className="mt-4 text-[13px] text-white/60">{onRequest && total ? "Estimate for priced items" : "Estimated hardware"}</p>
          <p className="text-[44px] font-semibold leading-none tracking-[-0.03em] tabular-nums">{total ? formatINR(total) : "On request"}</p>
          <p className="mt-2 text-[13px] leading-snug text-white/60">
            {devices} devices{onRequest ? `, ${onRequest} priced on request` : ""}. Installation and wiring are quoted after a free site visit.
          </p>
          <ul className="mt-6 max-h-[260px] space-y-2 overflow-y-auto border-t border-white/10 pt-5 text-[14px]">
            {lines.map((l) => (
              <li key={l.r.id} className="flex justify-between gap-3">
                <span className="min-w-0 truncate text-white/80">
                  {l.q} × {l.p.model || l.p.name}
                </span>
                <span className="shrink-0 tabular-nums text-white/60">{l.p.price ? formatINR(l.p.price * l.q) : "On request"}</span>
              </li>
            ))}
            {!lines.length ? <li className="text-white/60">Add something to start your plan.</li> : null}
          </ul>
          <div className="mt-6 grid gap-2.5">
            <button type="button" onClick={addAll} disabled={!lines.length} className="btn-light w-full !py-3 disabled:opacity-40">
              Get an exact quote
            </button>
            <a href={whatsappUrl(whatsapp, waText)} target="_blank" rel="noopener noreferrer" className="btn w-full bg-whatsapp !py-3 text-white hover:brightness-110">
              <WhatsAppGlyph className="size-4" /> Send plan on WhatsApp
            </a>
          </div>
        </div>
        <p className="mt-4 px-2 text-[12px] leading-snug text-smoke">Estimates use current website prices and are for planning only. Your final quote is confirmed by our team.</p>
      </aside>
    </div>
  );
}
