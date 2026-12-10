import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RevealWords } from "./Reveal";

export function SectionHead({ eyebrow, title, text, href, linkText, dark = false }: { eyebrow?: string; title: string; text?: string; href?: string; linkText?: string; dark?: boolean }) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {eyebrow ? <p className={`eyebrow ${dark ? "!text-bronze-light" : ""}`}>{eyebrow}</p> : null}
        <RevealWords text={title} className="display mt-4 text-4xl sm:text-5xl lg:text-[64px]" />
        {text ? <p className={`mt-5 max-w-xl leading-relaxed ${dark ? "text-stone/70" : "text-smoke"}`}>{text}</p> : null}
      </div>
      {href ? (
        <Link href={href} className={`link-lux shrink-0 ${dark ? "text-stone" : ""}`}>
          {linkText ?? "View all"} <ArrowRight className="size-4" strokeWidth={1.5} />
        </Link>
      ) : null}
    </div>
  );
}
