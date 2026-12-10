import { formatINR } from "@/lib/catalog";
import type { PriceInfo } from "@/lib/price";

export function PriceTag({ info, size = "sm", showNote = false }: { info: PriceInfo; size?: "sm" | "lg"; showNote?: boolean }) {
  if (!info.show || !info.price) {
    return <span className={`${size === "lg" ? "text-[17px]" : "text-[15px]"} text-smoke`}>Price on request</span>;
  }
  return (
    <span className="inline-flex flex-col">
      <span className="inline-flex items-baseline gap-2">
        <span className={size === "lg" ? "text-[28px] font-semibold tracking-[-0.02em]" : "text-[15px]"}>{formatINR(info.price)}</span>
        {info.mrp ? <s className="text-sm text-mist">{formatINR(info.mrp)}</s> : null}
      </span>
      {showNote && info.note ? <span className="mt-1 text-xs text-smoke">{info.note}</span> : null}
    </span>
  );
}
