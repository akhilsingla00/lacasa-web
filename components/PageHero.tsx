import Image from "next/image";
import { Breadcrumbs } from "./Breadcrumbs";

/** The top of an inner page. With a picture it opens as a full-width scene; without one it stays plain. */
export function PageHero({
  title,
  text,
  crumbs,
  image,
  children,
}: {
  eyebrow?: string;
  title: string;
  text?: string | null;
  crumbs?: { name: string; path: string }[];
  image?: string | null;
  children?: React.ReactNode;
}) {
  if (image) {
    return (
      <section className="mb-14 lg:mb-20">
        <div className="relative flex min-h-[460px] flex-col justify-end overflow-hidden bg-night text-white lg:min-h-[600px]">
          <Image src={image} alt="" fill preload sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-night/85 via-night/30 to-night/15" aria-hidden />
          <div className="container-lux relative pb-12 pt-32 lg:pb-16">
            <h1 className="display max-w-[15ch] text-[50px] sm:text-[76px] lg:text-[104px]">{title}</h1>
            {text ? <p className="mt-7 max-w-[54ch] text-[17px] leading-[1.5] text-white/90 sm:text-[19px]">{text}</p> : null}
          </div>
        </div>
        <div className="container-lux">
          {crumbs ? (
            <div className="pt-5">
              <Breadcrumbs items={crumbs} />
            </div>
          ) : null}
          {children}
        </div>
      </section>
    );
  }
  return (
    <section className="container-lux pb-10 pt-6 lg:pb-14">
      {crumbs ? <Breadcrumbs items={crumbs} /> : null}
      <h1 className="display mt-12 max-w-[16ch] text-[50px] sm:text-[76px] lg:text-[96px]">{title}</h1>
      {text ? <p className="subhead mt-7 max-w-[54ch]">{text}</p> : null}
      {children}
    </section>
  );
}
