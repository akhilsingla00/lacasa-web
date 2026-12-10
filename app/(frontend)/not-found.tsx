import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-lux flex min-h-[60vh] flex-col items-start justify-center py-24">
      <p className="eyebrow">404</p>
      <h1 className="mt-2 text-[48px] font-semibold leading-tight tracking-[-0.03em] sm:text-[64px]">This door is locked.</h1>
      <p className="mt-4 max-w-md text-smoke">The page you&apos;re looking for has moved or doesn&apos;t exist.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/products" className="btn-dark">Browse products</Link>
        <Link href="/" className="btn-outline">Home</Link>
      </div>
    </section>
  );
}
