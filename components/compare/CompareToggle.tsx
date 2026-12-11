"use client";

import { Check, GitCompareArrows } from "lucide-react";
import { compareList } from "@/lib/localList";

/** Adds a product to (or takes it off) the compare list. Up to 4 products. */
export function CompareToggle({ slug, name, variant = "chip", className = "" }: { slug: string; name: string; variant?: "chip" | "button"; className?: string }) {
  const ids = compareList.useIds();
  const on = ids.includes(slug);
  const full = !on && ids.length >= compareList.max;
  const label = on ? `Remove ${name} from compare` : full ? "Compare holds 4 products" : `Add ${name} to compare`;

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={() => compareList.toggle(slug)}
        disabled={full}
        aria-pressed={on}
        title={label}
        className={`btn w-full !py-3.5 ring-1 ring-inset transition ${on ? "bg-ink text-white ring-ink" : "text-ink ring-line hover:ring-ink"} disabled:opacity-50 ${className}`}
      >
        {on ? <Check className="size-4" strokeWidth={2} /> : <GitCompareArrows className="size-4" strokeWidth={1.6} />}
        {on ? "Added to compare" : "Compare"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        compareList.toggle(slug);
      }}
      disabled={full}
      aria-pressed={on}
      aria-label={label}
      title={label}
      className={`relative z-10 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium transition ${
        on ? "bg-ink text-white" : "bg-white/80 text-charcoal ring-1 ring-inset ring-line hover:ring-ink"
      } disabled:opacity-40 ${className}`}
    >
      {on ? <Check className="size-3" strokeWidth={2.4} /> : <GitCompareArrows className="size-3" strokeWidth={1.8} />}
      Compare
    </button>
  );
}
