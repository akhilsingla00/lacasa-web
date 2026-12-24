import { Plus } from "lucide-react";
import { JsonLd } from "./JsonLd";
import { faqJsonLd } from "@/lib/structuredData";

export function Faqs({ faqs, title = "Questions, answered." }: { faqs: { question: string; answer: string; id?: string | null }[]; title?: string }) {
  if (!faqs.length) return null;
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
      <div>
        <h2 className="font-display text-[38px] font-[430] leading-[1.02] tracking-[-0.01em] sm:text-[52px]">{title}</h2>
      </div>
      <div className="divide-y divide-line border-y border-line">
        {faqs.map((f) => (
          <details key={f.question} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[19px] font-semibold tracking-[-0.015em] [&::-webkit-details-marker]:hidden">
              {f.question}
              <Plus className="size-4 shrink-0 transition group-open:rotate-45" strokeWidth={1.5} />
            </summary>
            <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-charcoal">{f.answer}</p>
          </details>
        ))}
      </div>
      <JsonLd data={faqJsonLd(faqs)} />
    </div>
  );
}
