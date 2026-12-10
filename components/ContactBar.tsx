"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { Check, FileText, Phone } from "lucide-react";
import { useQuote } from "./QuoteProvider";
import { telUrl, whatsappUrl } from "@/lib/contact";

export const WhatsAppGlyph = ({ className = "size-4" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 004.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0012.04 2zm5.8 14.04c-.24.69-1.42 1.32-1.96 1.36-.5.05-.98.23-3.32-.69-2.8-1.1-4.58-3.97-4.72-4.15-.14-.18-1.12-1.49-1.12-2.85 0-1.35.71-2.02.96-2.29.25-.28.55-.35.73-.35l.53.01c.17.01.4-.06.62.48.24.56.8 1.94.87 2.08.07.14.12.3.02.48-.09.19-.14.3-.28.46-.14.16-.29.36-.42.48-.14.14-.28.29-.12.57.16.28.73 1.2 1.56 1.94 1.07.96 1.98 1.25 2.26 1.39.28.14.44.12.6-.07.17-.19.7-.81.89-1.09.18-.28.37-.23.62-.14.25.09 1.6.76 1.88.9.28.14.46.21.53.32.07.12.07.67-.17 1.36z" />
  </svg>
);

/** Slim WhatsApp / Call / Quote bar: a pill on desktop, a bottom bar on phones. Also shows “added to quote list” toasts. */
export function ContactBar({ whatsapp, phone }: { whatsapp: string; phone: string }) {
  const pathname = usePathname();
  const { count, lastAdded } = useQuote();
  const waText = "Hi LACASA, I found you on your website and would like to know more.";
  if (pathname?.startsWith("/admin")) return null;
  return (
    <>
      <AnimatePresence>
        {lastAdded ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed inset-x-4 bottom-20 z-50 mx-auto flex max-w-sm items-center gap-3 rounded-2xl bg-ink p-3 pr-4 text-sm text-stone shadow-2xl md:bottom-24 md:left-auto md:right-6 md:mx-0"
            role="status"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-bronze">
              <Check className="size-4" />
            </span>
            <span className="min-w-0 flex-1 truncate">{lastAdded.name} added</span>
            <Link href="/quote" className="shrink-0 font-medium text-bronze-light">
              View list
            </Link>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="fixed bottom-6 right-6 z-40 hidden items-center gap-1 rounded-full bg-ink/90 p-1.5 text-stone shadow-xl ring-1 ring-white/10 backdrop-blur md:flex">
        <a href={whatsappUrl(whatsapp, waText)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[13px] transition hover:bg-white/10">
          <WhatsAppGlyph className="size-4 text-[#4fd67f]" /> WhatsApp
        </a>
        <a href={telUrl(phone)} className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[13px] transition hover:bg-white/10">
          <Phone className="size-4" strokeWidth={1.5} /> Call
        </a>
        <Link href="/quote" className="inline-flex items-center gap-2 rounded-full bg-stone px-4 py-2.5 text-[13px] font-medium text-ink">
          <FileText className="size-4" strokeWidth={1.5} /> Quote{count ? ` (${count})` : ""}
        </Link>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] text-[12px] font-medium backdrop-blur-xl md:hidden">
        <a href={whatsappUrl(whatsapp, waText)} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1 py-2.5">
          <WhatsAppGlyph className="size-5 text-whatsapp" /> WhatsApp
        </a>
        <a href={telUrl(phone)} className="flex flex-col items-center gap-1 border-x border-line py-2.5">
          <Phone className="size-5" strokeWidth={1.5} /> Call
        </a>
        <Link href="/quote" className="flex flex-col items-center gap-1 py-2.5">
          <FileText className="size-5" strokeWidth={1.5} /> Quote{count ? ` (${count})` : ""}
        </Link>
      </div>
    </>
  );
}
