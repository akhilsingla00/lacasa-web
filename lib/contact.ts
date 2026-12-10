/** WhatsApp and phone links. */
export const digits = (s?: string | null) => (s ?? "").replace(/\D/g, "");

export function whatsappUrl(number: string | null | undefined, text?: string) {
  let n = digits(number);
  if (n.length === 10) n = `91${n}`;
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export const telUrl = (phone?: string | null) => `tel:+${(() => {
  const n = digits(phone);
  return n.length === 10 ? `91${n}` : n;
})()}`;

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
