/**
 * Old WordPress / WooCommerce addresses → new pages.
 * Add more here when you spot an old link in Google Search Console (Pages → Not found).
 */
export const LEGACY_REDIRECTS: { source: string; destination: string }[] = [
  { source: "/shop", destination: "/products" },
  { source: "/shop/:path*", destination: "/products" },
  { source: "/product-category/:slug*", destination: "/products" },
  { source: "/product/:slug", destination: "/products/find/:slug" },
  { source: "/cart", destination: "/quote" },
  { source: "/checkout", destination: "/quote" },
  { source: "/my-account", destination: "/contact" },
  { source: "/contact-us", destination: "/contact" },
  { source: "/about-us", destination: "/about" },
  { source: "/home", destination: "/" },
];
