"use client";

import { Check, Plus } from "lucide-react";
import { useQuote, type QuoteItem } from "./QuoteProvider";

export function AddToQuote({ item, variant = "icon", className = "" }: { item: Omit<QuoteItem, "qty">; variant?: "icon" | "button"; className?: string }) {
  const { add, has } = useQuote();
  const added = has(item.id);
  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          add(item);
        }}
        aria-label={added ? `${item.name} is in your quote list, add one more` : `Add ${item.name} to quote list`}
        className={`grid size-9 place-items-center rounded-full bg-white text-ink shadow-[0_2px_10px_rgb(0_0_0/0.10)] transition hover:bg-accent hover:text-white ${className}`}
      >
        {added ? <Check className="size-4" strokeWidth={1.6} /> : <Plus className="size-4" strokeWidth={1.6} />}
      </button>
    );
  }
  return (
    <button type="button" onClick={() => add(item)} className={`btn-outline ${className}`}>
      {added ? <Check className="size-4" strokeWidth={1.6} /> : <Plus className="size-4" strokeWidth={1.6} />}
      {added ? "Added to quote list" : "Add to quote list"}
    </button>
  );
}
