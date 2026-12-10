import { NextResponse } from "next/server";
import { getCategories, getPayloadClient, productPath } from "@/lib/cms/queries";

/** Old WooCommerce product links (/product/<slug>) land here: find the closest product by slug or model number. */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const payload = await getPayloadClient();
  const model = slug.match(/lc[-_ ]?(\d{3})/i)?.[1];
  const where = model
    ? { and: [{ _status: { equals: "published" } }, { or: [{ slug: { equals: slug } }, { model: { like: `LC${model}` } }] }] }
    : { and: [{ _status: { equals: "published" } }, { slug: { equals: slug } }] };
  const res = await payload.find({ collection: "products", where: where as never, limit: 1, depth: 1 });
  const target = res.docs[0] ? productPath(res.docs[0], await getCategories()) : "/products";
  return NextResponse.redirect(new URL(target, req.url), 301);
}
