"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useQuote } from "./QuoteProvider";
import { EnquiryForm } from "./EnquiryForm";
import { WhatsAppGlyph } from "./ContactBar";
import { whatsappUrl } from "@/lib/contact";

export function QuoteList({ whatsapp, siteUrl }: { whatsapp: string; siteUrl: string }) {
  const { items, setQty, remove, clear } = useQuote();
  const waText = items.length
    ? `Hi LACASA, please share a quote for:\n${items.map((i) => `• ${i.qty} × ${i.name}`).join("\n")}\n\n(From ${siteUrl}/quote)`
    : "Hi LACASA, I'd like a quote.";

  return (
    <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
      <div>
        <h2 className="text-xs uppercase tracking-[0.2em] text-smoke">Your list</h2>
        {items.length ? (
          <ul className="mt-5 divide-y divide-line border-y border-line">
            {items.map((i) => (
              <li key={i.id} className="flex items-center gap-4 py-4">
                <Link href={i.href} className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-stone">
                  {i.image ? <Image src={i.image} alt="" fill sizes="80px" className="object-contain p-2" /> : null}
                </Link>
                <div className="min-w-0 flex-1">
                  {i.model ? <p className="eyebrow">{i.model}</p> : null}
                  <Link href={i.href} className="mt-1 block truncate text-sm font-medium">
                    {i.name}
                  </Link>
                </div>
                <div className="flex items-center rounded-full ring-1 ring-line">
                  <button type="button" onClick={() => setQty(i.id, i.qty - 1)} className="grid size-9 place-items-center" aria-label="One less">
                    <Minus className="size-3.5" />
                  </button>
                  <input
                    value={i.qty}
                    onChange={(e) => setQty(i.id, Number(e.target.value) || 1)}
                    inputMode="numeric"
                    className="w-10 bg-transparent text-center text-sm outline-none"
                    aria-label={`Quantity of ${i.name}`}
                  />
                  <button type="button" onClick={() => setQty(i.id, i.qty + 1)} className="grid size-9 place-items-center" aria-label="One more">
                    <Plus className="size-3.5" />
                  </button>
                </div>
                <button type="button" onClick={() => remove(i.id)} className="grid size-9 place-items-center rounded-full text-smoke hover:bg-stone hover:text-ink" aria-label={`Remove ${i.name}`}>
                  <Trash2 className="size-4" strokeWidth={1.5} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-5 rounded-[var(--radius-card)] bg-stone p-8">
            <p className="text-smoke">Your quote list is empty. Add products with the + button, or just tell us what you need in the form.</p>
            <Link href="/products" className="btn-dark mt-6">
              Browse products
            </Link>
          </div>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={whatsappUrl(whatsapp, waText)} target="_blank" rel="noopener noreferrer" className="btn bg-whatsapp text-white hover:brightness-110">
            <WhatsAppGlyph className="size-4" /> Send list on WhatsApp
          </a>
          {items.length ? (
            <button type="button" onClick={clear} className="btn-outline">
              Clear list
            </button>
          ) : null}
        </div>
      </div>
      <div className="rounded-[var(--radius-card)] bg-stone p-6 sm:p-10">
        <h2 className="font-display text-[34px] font-[430] leading-[1.02] tracking-[-0.01em] sm:text-[42px]">Request your quote</h2>
        <p className="mt-2 text-sm text-smoke">Prices, availability and installation, for your exact list.</p>
        <div className="mt-8">
          <EnquiryForm kind="quote" items={items.map((i) => ({ id: i.id, name: i.name, qty: i.qty }))} submitLabel="Request quote" onSent={clear} />
        </div>
      </div>
    </div>
  );
}
