import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Category, Product, SiteSetting } from "@/payload-types";
import { mediaAlt, mediaUrl } from "@/lib/media";
import { priceInfo } from "@/lib/price";
import { formatINR } from "@/lib/catalog";
import { productPath } from "@/lib/cms/queries";
import { UnlockIcons } from "./UnlockIcons";
import { AddToQuote } from "./AddToQuote";
import { CompareToggle } from "./compare/CompareToggle";

export function ProductCard({
  product,
  settings,
  categories,
  preload = false,
  tone = "stone",
}: {
  product: Product;
  settings: SiteSetting;
  categories?: Category[];
  preload?: boolean;
  tone?: "stone" | "white";
}) {
  const img = product.images?.[0]?.image;
  const src = mediaUrl(img, "card");
  const href = productPath(product, categories);
  const price = priceInfo(product, settings);
  return (
    <article
      className={`group relative flex h-full flex-col rounded-[var(--radius-card)] px-6 pb-7 pt-6 text-center transition-shadow duration-300 hover:shadow-[0_8px_40px_-12px_rgb(0_0_0/0.18)] ${
        tone === "white" ? "bg-white" : "bg-stone"
      }`}
    >
      <div className="absolute left-4 top-4 z-10 opacity-100 transition-opacity md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100 md:has-[[aria-pressed=true]]:opacity-100">
        <CompareToggle slug={product.slug} name={product.name} />
      </div>
      <div className="absolute right-4 top-4 z-10">
        <AddToQuote item={{ id: String(product.id), slug: product.slug, name: product.name, model: product.model, image: src, href }} />
      </div>
      <div className="relative mx-auto aspect-square w-full max-w-[280px]">
        {src ? (
          <Image
            src={src}
            alt={mediaAlt(img, product.name)}
            fill
            sizes="(min-width:1024px) 280px, (min-width:640px) 40vw, 80vw"
            preload={preload}
            className={`object-contain transition-transform duration-500 ease-[var(--ease-lux)] group-hover:scale-[1.03] ${tone === "stone" ? "mix-blend-multiply" : ""}`}
          />
        ) : null}
      </div>
      <div className="mt-5 flex flex-1 flex-col items-center">
        {product.badge ? <p className="text-[12px] font-semibold text-[#b64400]">{product.badge}</p> : <p className="h-[18px]" aria-hidden />}
        <h3 className="mt-1 text-[21px] font-semibold leading-tight tracking-[-0.02em]">
          <Link href={href} className="after:absolute after:inset-0 after:content-['']">
            {product.model || product.name}
          </Link>
        </h3>
        {product.model ? <p className="mt-1 text-[14px] text-smoke">{product.name.replace(product.model, "").trim()}</p> : null}
        {product.tagline ? <p className="mt-3 line-clamp-2 max-w-[30ch] text-[15px] leading-snug text-charcoal">{product.tagline}</p> : null}
        <div className="mt-4">
          <UnlockIcons methods={product.unlockMethods} limit={5} />
        </div>
        <div className="mt-auto pt-5">
          <p className="text-[15px] text-ink">
            {price.show && price.price ? formatINR(price.price) : "Price on request"}
            {price.show && price.mrp ? <s className="ml-2 text-[13px] text-mist">{formatINR(price.mrp)}</s> : null}
          </p>
          <span className="link-lux mt-2 !text-[15px]">
            Learn more <ChevronRight className="size-3.5" strokeWidth={2.2} />
          </span>
        </div>
      </div>
    </article>
  );
}
