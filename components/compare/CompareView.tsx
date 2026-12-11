"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Check, Link2, Minus, Plus, X } from "lucide-react";
import { compareList } from "@/lib/localList";
import { doorTypeLabel, formatINR, unlockLabel } from "@/lib/catalog";
import { CONNECTIVITY_LABEL, POWER_LABEL, type ProductLite } from "@/lib/productLite";
import { siteUrl, whatsappUrl } from "@/lib/contact";
import { useQuote } from "@/components/QuoteProvider";
import { WhatsAppGlyph } from "@/components/ContactBar";
import { UnlockIcon } from "@/components/UnlockIcons";

type Row = { label: string; values: React.ReactNode[]; keys: string[]; method?: string };

export function CompareView({ catalog, initial, whatsapp }: { catalog: ProductLite[]; initial: string[]; whatsapp: string }) {
  const stored = compareList.useIds();
  const [onlyDiff, setOnlyDiff] = useState(false);
  const [copied, setCopied] = useState(false);
  const { add, has } = useQuote();

  // A shared link (?p=lc820,lc825) replaces the visitor's own picks.
  useEffect(() => {
    if (initial.length) compareList.set(initial);
  }, [initial]);

  const slugs = stored.length ? stored : initial;
  const key = slugs.join(",");
  const items = useMemo(() => key.split(",").map((s) => catalog.find((c) => c.slug === s)).filter((c): c is ProductLite => Boolean(c)), [key, catalog]);

  // Keep the address bar shareable.
  useEffect(() => {
    window.history.replaceState(null, "", key ? `/compare?p=${key}` : "/compare");
  }, [key]);

  const rows = useMemo<Row[]>(() => {
    const r: Row[] = [];
    const text = (label: string, get: (p: ProductLite) => string | null | undefined) => {
      const raw = items.map((p) => get(p) ?? "");
      if (raw.every((v) => !v)) return;
      r.push({ label, keys: raw, values: raw.map((v) => v || <Minus key="m" className="size-4 text-mist" aria-label="Not listed" />) });
    };
    text("Price", (p) => (p.price ? formatINR(p.price) : "On request"));
    text("Category", (p) => p.category);
    text("Door", (p) => p.doors.map(doorTypeLabel).join(", "));
    text("App", (p) => (p.connectivity ? CONNECTIVITY_LABEL[p.connectivity] : ""));
    text("Power", (p) => (p.power ? POWER_LABEL[p.power] : ""));
    const methods = [...new Set(items.flatMap((p) => p.unlock))];
    for (const m of methods) {
      const keys = items.map((p) => (p.unlock.includes(m) ? "yes" : "no"));
      r.push({
        label: unlockLabel(m),
        method: m,
        keys,
        values: keys.map((k) => (k === "yes" ? <Check key="y" className="size-5 text-accent" strokeWidth={2.2} aria-label="Yes" /> : <Minus key="n" className="size-4 text-line" aria-label="No" />)),
      });
    }
    const specLabels = [...new Set(items.flatMap((p) => p.specs.map((s) => s.label)))];
    for (const l of specLabels) text(l, (p) => p.specs.find((s) => s.label === l)?.value);
    return r;
  }, [items]);

  const shown = onlyDiff && items.length > 1 ? rows.filter((r) => new Set(r.keys).size > 1) : rows;
  const unlockStart = rows.findIndex((r) => r.method);

  const available = catalog.filter((c) => !items.some((i) => i.slug === c.slug));
  const groups = [...new Set(available.map((c) => c.category))];

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: "LACASA comparison", url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {}
  };

  const waText = `Hi LACASA, I'm comparing ${items.map((i) => i.model || i.name).join(", ")}. Which one would you suggest for my door?\n${siteUrl()}/compare?p=${key}`;
  const cols = Math.max(items.length, 1) + (items.length < compareList.max ? 1 : 0);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <label className="inline-flex cursor-pointer items-center gap-3 text-[15px]">
          <span className={`relative h-[26px] w-[44px] rounded-full transition ${onlyDiff ? "bg-accent" : "bg-sand"}`}>
            <input type="checkbox" className="peer sr-only" checked={onlyDiff} onChange={(e) => setOnlyDiff(e.target.checked)} />
            <span className={`absolute top-[3px] size-5 rounded-full bg-white shadow transition-all ${onlyDiff ? "left-[21px]" : "left-[3px]"}`} />
          </span>
          Only differences
        </label>
        <div className="flex flex-wrap gap-2">
          {items.length ? (
            <>
              <button type="button" onClick={share} className="btn-ghost !py-2 !text-[14px]">
                <Link2 className="size-4" strokeWidth={1.6} /> {copied ? "Link copied" : "Share"}
              </button>
              <a href={whatsappUrl(whatsapp, waText)} target="_blank" rel="noopener noreferrer" className="btn !py-2 !text-[14px] bg-whatsapp text-white hover:brightness-110">
                <WhatsAppGlyph className="size-4" /> Ask which to pick
              </a>
            </>
          ) : null}
        </div>
      </div>

      <div className="no-scrollbar -mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[640px] table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[150px] sm:w-[200px]" />
            {Array.from({ length: cols }).map((_, i) => (
              <col key={i} />
            ))}
          </colgroup>
          <thead>
            <tr className="align-top">
              <th scope="col" className="sticky left-0 z-10 bg-white pt-8 text-[13px] font-normal text-smoke">
                <span className="sr-only">Feature</span>
                {items.length}/{compareList.max} selected
              </th>
              {items.map((p) => (
                <th key={p.slug} scope="col" className="px-2 pt-8 font-normal sm:px-4">
                  <div className="relative rounded-[var(--radius-card)] bg-stone p-4 pb-5 text-center">
                    <button type="button" onClick={() => compareList.remove(p.slug)} className="absolute right-3 top-3 grid size-7 place-items-center rounded-full bg-white text-smoke hover:text-ink" aria-label={`Remove ${p.name}`}>
                      <X className="size-3.5" />
                    </button>
                    <div className="relative mx-auto aspect-square w-full max-w-[160px]">
                      {p.image ? <Image src={p.image} alt={p.name} fill sizes="160px" className="object-contain mix-blend-multiply" /> : null}
                    </div>
                    {p.badge ? <p className="mt-2 text-[12px] font-semibold text-[#b64400]">{p.badge}</p> : <p className="mt-2 h-[18px]" />}
                    <p className="text-[21px] font-semibold tracking-[-0.02em]">{p.model || p.name}</p>
                    <p className="mt-0.5 line-clamp-2 min-h-[36px] text-[13px] leading-snug text-smoke">{p.tagline}</p>
                    <div className="mt-4 grid gap-2">
                      <button
                        type="button"
                        onClick={() => add({ id: p.id, slug: p.slug, name: p.name, model: p.model, image: p.image, href: p.href })}
                        className={`btn !py-2 !text-[13px] ${has(p.id) ? "bg-ink text-white" : "bg-accent text-white hover:bg-accent-deep"}`}
                      >
                        {has(p.id) ? "In quote list" : "Add to quote"}
                      </button>
                      <Link href={p.href} className="text-[13px] text-accent hover:underline">
                        View product
                      </Link>
                    </div>
                  </div>
                </th>
              ))}
              {items.length < compareList.max ? (
                <th scope="col" className="px-2 pt-8 font-normal sm:px-4">
                  <label className="flex aspect-[3/4] max-h-[360px] w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border-2 border-dashed border-line p-4 text-center text-[14px] text-smoke transition hover:border-accent hover:text-accent">
                    <Plus className="size-7" strokeWidth={1.4} />
                    Add a product
                    <select
                      className="input-lux !py-2 !text-[14px]"
                      value=""
                      onChange={(e) => e.target.value && compareList.set([...items.map((i) => i.slug), e.target.value])}
                    >
                      <option value="">Choose…</option>
                      {groups.map((g) => (
                        <optgroup key={g} label={g}>
                          {available
                            .filter((c) => c.category === g)
                            .map((c) => (
                              <option key={c.slug} value={c.slug}>
                                {c.model ? `${c.model} · ` : ""}
                                {c.name.replace(c.model ?? "", "").trim() || c.name}
                              </option>
                            ))}
                        </optgroup>
                      ))}
                    </select>
                  </label>
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => {
              const isUnlockHead = rows.indexOf(r) === unlockStart;
              return (
                <tr key={r.label} className={`border-b border-line ${isUnlockHead ? "border-t-[10px] border-t-transparent" : ""}`}>
                  <th scope="row" className="sticky left-0 z-10 bg-white py-4 pr-3 align-top text-[14px] font-semibold sm:text-[15px]">
                    <span className="inline-flex items-center gap-2">
                      {r.method ? <UnlockIcon method={r.method} className="size-4 shrink-0 text-smoke" /> : null}
                      {r.label}
                    </span>
                  </th>
                  {r.values.map((v, i) => (
                    <td key={i} className="px-2 py-4 text-center align-top text-[14px] text-charcoal sm:px-4 sm:text-[15px]">
                      <span className="inline-flex justify-center">{v}</span>
                    </td>
                  ))}
                  {items.length < compareList.max ? <td /> : null}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {!items.length ? (
        <div className="mt-10 rounded-[var(--radius-card)] bg-stone p-10 text-center">
          <p className="text-[24px] font-semibold tracking-[-0.02em]">Nothing to compare yet.</p>
          <p className="mx-auto mt-2 max-w-md text-smoke">Tap “Compare” on any product, or add one above. Not sure where to start? Let us suggest a lock.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/lock-finder" className="btn-dark">Find my lock</Link>
            <Link href="/products/smart-door-locks" className="btn-outline">Browse door locks</Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
