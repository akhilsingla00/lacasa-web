import type { Product, SiteSetting } from "@/payload-types";
import { siteUrl } from "./contact";
import { mediaUrl } from "./media";
import { priceInfo } from "./price";

const abs = (u?: string | null) => (u ? (u.startsWith("http") ? u : `${siteUrl()}${u}`) : undefined);

export function organizationJsonLd(s: SiteSetting) {
  return {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    name: "LACASA",
    alternateName: "LACASA Automation",
    url: siteUrl(),
    logo: `${siteUrl()}/brand/lacasa-logo.png`,
    image: `${siteUrl()}/brand/lacasa-logo.png`,
    telephone: s.phone,
    email: s.email,
    address: s.address ? { "@type": "PostalAddress", streetAddress: s.address, addressCountry: "IN" } : undefined,
    areaServed: "IN",
    sameAs: [s.instagram, s.facebook, s.youtube, s.linkedin].filter(Boolean),
    aggregateRating:
      s.googleRating && s.googleReviewCount ? { "@type": "AggregateRating", ratingValue: s.googleRating, reviewCount: s.googleReviewCount } : undefined,
  };
}

export function productJsonLd(p: Product, s: SiteSetting, path: string) {
  const price = priceInfo(p, s);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.model || p.slug,
    mpn: p.model || undefined,
    brand: { "@type": "Brand", name: "LACASA" },
    description: p.summary || p.tagline || undefined,
    image: (p.images ?? []).map((i) => abs(mediaUrl(i.image, "large"))).filter(Boolean),
    url: `${siteUrl()}${path}`,
    offers: price.show
      ? { "@type": "Offer", priceCurrency: "INR", price: price.price, availability: "https://schema.org/InStock", url: `${siteUrl()}${path}` }
      : undefined,
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${siteUrl()}${it.path}` })),
  };
}

export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  if (!faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
}

/** JSON for a <script type="application/ld+json">, with "<" escaped so text can't close the script tag. */
export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
