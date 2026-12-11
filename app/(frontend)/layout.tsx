import type { Metadata, Viewport } from "next";
import "./globals.css";
import { MotionPrefs } from "@/components/MotionPrefs";
import { QuoteProvider } from "@/components/QuoteProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ContactBar } from "@/components/ContactBar";
import { Analytics } from "@/components/Analytics";
import { JsonLd } from "@/components/JsonLd";
import { CatalogProvider, type MiniProduct } from "@/components/CatalogContext";
import { CompareTray } from "@/components/compare/CompareTray";
import { getCategories, getProducts, getSettings, getSolutions, productPath } from "@/lib/cms/queries";
import { mediaUrl } from "@/lib/media";
import { siteUrl } from "@/lib/contact";
import { organizationJsonLd } from "@/lib/structuredData";

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: "LACASA | Smart Door Locks, Touch Panels & Home Automation", template: "%s | LACASA" },
    description:
      "LACASA designs premium smart door locks, Elite Series glass touch panels, motorised curtains and home automation for Indian homes, builders and hotels. Enquire on WhatsApp for prices and installation.",
    openGraph: { siteName: "LACASA", type: "website", locale: "en_IN" },
    alternates: { canonical: "/" },
  };
}

export const viewport: Viewport = { themeColor: "#ffffff" };

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories, solutions, products] = await Promise.all([getSettings(), getCategories(), getSolutions(), getProducts()]);
  const catId = (p: (typeof products)[number]) => (typeof p.category === "object" ? p.category?.id : p.category);
  const navCategories = categories.map((c) => ({
    name: c.name,
    slug: c.slug,
    tagline: c.tagline,
    image: mediaUrl(c.image, "card"),
    products: products.filter((p) => catId(p) === c.id).map((p) => ({ name: p.model || p.name, href: productPath(p, categories) })),
  }));
  const navSolutions = solutions.map((s) => ({ label: s.menuLabel || s.title, slug: s.slug }));
  const searchItems = products.map((p) => {
    const cat = categories.find((c) => c.id === (typeof p.category === "object" ? p.category?.id : p.category));
    return {
      name: p.name,
      model: p.model,
      href: productPath(p, categories),
      image: mediaUrl(p.images?.[0]?.image, "card"),
      category: cat?.name ?? "",
      keywords: [p.name, p.model, p.tagline, cat?.name, ...(p.unlockMethods ?? []), ...(p.doorTypes ?? [])].filter(Boolean).join(" ").toLowerCase(),
    };
  });

  const mini: MiniProduct[] = products.map((p, i) => ({
    slug: p.slug,
    name: p.name,
    model: p.model,
    image: searchItems[i].image,
    href: searchItems[i].href,
    category: searchItems[i].category,
  }));

  return (
    <html lang="en-IN" suppressHydrationWarning>
      <body className="min-h-dvh antialiased" suppressHydrationWarning>
        <Analytics gaId={settings.gaId} pixelId={settings.metaPixelId} />
        <JsonLd data={organizationJsonLd(settings)} />
        <QuoteProvider>
          <CatalogProvider products={mini}>
          <MotionPrefs>
            <Header categories={navCategories} solutions={navSolutions} searchItems={searchItems} phone={settings.phone} announcement={settings.announcement} />
            <main id="main" className="pb-16 md:pb-0">{children}</main>
            <Footer settings={settings} categories={categories} solutions={solutions} />
            <ContactBar whatsapp={settings.whatsapp} phone={settings.phone} />
            <CompareTray />
          </MotionPrefs>
          </CatalogProvider>
        </QuoteProvider>
      </body>
    </html>
  );
}
