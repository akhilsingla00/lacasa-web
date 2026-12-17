import Link from "next/link";

export function SectionHead({
  eyebrow,
  title,
  text,
  href,
  linkText,
  dark = false,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  href?: string;
  linkText?: string;
  dark?: boolean;
  align?: "center" | "left";
}) {
  const centered = align === "center";
  return (
    <div className={centered ? "mx-auto max-w-3xl text-center" : "flex flex-col gap-4 md:flex-row md:items-end md:justify-between"}>
      <div className={centered ? "" : "max-w-2xl"}>
        {eyebrow ? <p className={`eyebrow ${dark ? "!text-mist" : ""}`}>{eyebrow}</p> : null}
        <h2 className={`headline ${centered ? "" : "max-w-[18ch]"} ${eyebrow ? "mt-2" : ""} ${dark ? "text-white" : ""}`}>{title}</h2>
        {text ? <p className={`subhead mt-4 ${centered ? "mx-auto max-w-2xl" : "max-w-xl"} ${dark ? "!text-mist" : ""}`}>{text}</p> : null}
      </div>
      {href ? (
        <Link href={href} className={`link-lux shrink-0 ${centered ? "mt-5" : ""} ${dark ? "!text-accent-light" : ""}`}>
          {linkText ?? "View all"}
        </Link>
      ) : null}
    </div>
  );
}
