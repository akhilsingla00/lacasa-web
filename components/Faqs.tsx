import { Plus } from "lucide-react";
import { JsonLd } from "./JsonLd";
import { faqJsonLd } from "@/lib/structuredData";

export function Faqs({ faqs, title = "Questions, answered." }: { faqs: { question: string; answer: string; id?: string | null }[]; title?: string }) {
  if (!faqs.length) return null;
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
      <div>
        <p className="eyebrow">FAQ</p>
        <h2 className="display mt-4 text-4xl lg:text-5xl">{title}</h2>
      </div>
      <div className="divide-y divide-line border-y border-line">
        {faqs.map((f) => (
          <details key={f.question} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-base font-medium [&::-webkit-details-marker]:hidden">
              {f.question}
              <Plus className="size-4 shrink-0 transition group-open:rotate-45" strokeWidth={1.5} />
            </summary>
            <p className="mt-3 max-w-2xl leading-relaxed text-smoke">{f.answer}</p>
          </details>
        ))}
      </div>
      <JsonLd data={faqJsonLd(faqs)} />
    </div>
  );
}
