import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Category, Product, SiteSetting } from "@/payload-types";
import { mediaAlt, mediaUrl } from "@/lib/media";
import { priceInfo } from "@/lib/price";
import { productPath } from "@/lib/cms/queries";
import { PriceTag } from "./PriceTag";
import { UnlockIcons } from "./UnlockIcons";
import { AddToQuote } from "./AddToQuote";

export function ProductCard({ product, settings, categories, preload = false }: { product: Product; settings: SiteSetting; categories?: Category[]; preload?: boolean }) {
  const img = product.images?.[0]?.image;
  const src = mediaUrl(img, "card");
  const href = productPath(product, categories);
  return (
    <article className="group relative flex flex-col">
      <Link href={href} className="on-stone relative block aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] bg-stone">
        {src ? (
          <Image
            src={src}
            alt={mediaAlt(img, product.name)}
            fill
            sizes="(min-width:1024px) 25vw, (min-width:640px) 45vw, 90vw"
            preload={preload}
            className="product-shot object-contain p-6 transition-transform duration-[1.2s] ease-[var(--ease-lux)] group-hover:scale-[1.04]"
          />
        ) : null}
        {product.badge ? (
          <span className="absolute left-4 top-4 rounded-full bg-ink px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-stone">{product.badge}</span>
        ) : null}
      </Link>
      <div className="absolute right-3 top-3 z-10">
        <AddToQuote item={{ id: String(product.id), slug: product.slug, name: product.name, model: product.model, image: src, href }} />
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          {product.model ? <p className="eyebrow mb-1.5">{product.model}</p> : null}
          <p className="text-[15px] font-medium leading-snug">
            <Link href={href} className="after:absolute after:inset-0 after:content-['']">
              {product.name}
            </Link>
          </p>
          {product.tagline ? <p className="mt-1 line-clamp-2 text-sm text-smoke">{product.tagline}</p> : null}
        </div>
        <ArrowUpRight className="mt-1 size-4 shrink-0 text-mist transition group-hover:text-ink" strokeWidth={1.5} />
      </div>
      <div className="relative mt-3 flex items-center justify-between gap-3">
        <PriceTag info={priceInfo(product, settings)} />
        <UnlockIcons methods={product.unlockMethods} limit={4} />
      </div>
    </article>
  );
}
