import type { Metadata } from "next";
import Image from "next/image";
import { getProjects, getSettings } from "@/lib/cms/queries";
import { mediaAlt, mediaUrl } from "@/lib/media";
import { PageHero } from "@/components/PageHero";
import { CtaBand } from "@/components/CtaBand";
import { Reveal } from "@/components/Reveal";

export const revalidate = 300;
export const metadata: Metadata = { title: "Projects", description: "Homes, villas, apartments and hotels automated with LACASA.", alternates: { canonical: "/projects" } };

export default async function ProjectsPage() {
  const [projects, settings] = await Promise.all([getProjects(), getSettings()]);
  return (
    <>
      <PageHero eyebrow="Projects" title="Homes we've made smarter." text="A selection of LACASA installations across homes, villas, apartments and hotels." crumbs={[{ name: "Projects", path: "/projects" }]} />
      <section className="container-lux pb-16">
        {projects.length ? (
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
            {projects.map((p, i) => {
              const img = mediaUrl(p.image, "large");
              const isTall = i % 3 === 1;
              return (
                <Reveal key={p.id} delay={(i % 3) * 0.06} className="mb-4 break-inside-avoid">
                  <figure className="group overflow-hidden rounded-[var(--radius-card)] bg-stone">
                    <div className={`relative ${isTall ? "aspect-[3/4]" : "aspect-[4/3]"}`}>
                      {img ? <Image src={img} alt={mediaAlt(p.image, p.title)} fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover transition duration-[1.2s] group-hover:scale-105" /> : null}
                    </div>
                    <figcaption className="p-5">
                      <p className="font-medium">{p.title}</p>
                      {p.location ? <p className="mt-1 text-sm text-smoke">{p.location}</p> : null}
                      {p.description ? <p className="mt-3 text-sm text-charcoal/80">{p.description}</p> : null}
                    </figcaption>
                  </figure>
                </Reveal>
              );
            })}
          </div>
        ) : (
          <div className="rounded-[var(--radius-card)] bg-stone p-10 text-center sm:p-16">
            <p className="font-display text-[34px] font-[430] leading-[1.02] tracking-[-0.01em] sm:text-[42px]">Our project gallery is coming soon.</p>
            <p className="mx-auto mt-4 max-w-md text-smoke">Meanwhile, see our latest installations on Instagram.</p>
            {settings.instagram ? (
              <a href={settings.instagram} target="_blank" rel="noopener noreferrer" className="btn-dark mt-8">
                Follow @lacasaautomation
              </a>
            ) : null}
          </div>
        )}
      </section>
      <CtaBand settings={settings} />
    </>
  );
}
