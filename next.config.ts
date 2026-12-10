import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";
import { safeFilename } from "./lib/chunkNames";
import { LEGACY_REDIRECTS } from "./lib/redirects";

const SECURITY_HEADERS = [
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
];

const nextConfig: NextConfig = {
  experimental: { cpus: 2 },
  poweredByHeader: false,
  // Pages refresh every few minutes; stop the CDN serving a stale page (pointing at deleted scripts) for too long.
  expireTime: 3600,
  // Script file names without brackets, which Hostinger's CDN can fail to serve (see lib/chunkNames.ts).
  webpack(config, { isServer, dev }) {
    if (!isServer && !dev && config.output) {
      if (typeof config.output.filename === "string") config.output.filename = safeFilename(config.output.filename);
      if (typeof config.output.chunkFilename === "string") config.output.chunkFilename = safeFilename(config.output.chunkFilename);
    }
    return config;
  },
  // Addresses from the old WordPress / WooCommerce site, so old Google results and shared links still land.
  async redirects() {
    return LEGACY_REDIRECTS.map((r) => ({ ...r, permanent: true }));
  },
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      { source: "/fonts/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/seed/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
    ];
  },
  images: {
    qualities: [70, 75],
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
