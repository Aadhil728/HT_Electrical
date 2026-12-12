import type { Product } from "./types";

/**
 * The public address of the website. Set NEXT_PUBLIC_SITE_URL (e.g. https://www.yourdomain.lk) once the
 * domain is connected. Until then the Vercel address is used so links, sitemap and previews still work.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
  "http://localhost:3000"
).replace(/\/+$/, "");

export const business = {
  name: "HT Electrical & Multi Center",
  shortName: "HT Electrical",
  phone: "+94769130318",
  streetAddress: "No. 199/F2, Main Street, Pallam",
  locality: "Malwana",
  region: "Western Province",
  country: "LK",
  description: "Lighting and domestic electrical products from Malwana, Sri Lanka: wall lights, outdoor lights, ceiling fans, switches, MCB breakers and wires, with islandwide delivery.",
  keywords: ["electrical shop Malwana", "electrical items Sri Lanka", "wall lights", "outdoor lights", "ceiling fans", "switches and sockets", "MCB breakers", "electrical wires", "LED bulbs", "HT Electrical"],
};

export const absoluteUrl = (path = "/") => `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;

const availability: Record<Product["stockStatus"], string> = {
  in_stock: "https://schema.org/InStock",
  low_stock: "https://schema.org/LimitedAvailability",
  preorder: "https://schema.org/PreOrder",
  out_of_stock: "https://schema.org/OutOfStock",
};

export function productJsonLd(product: Product) {
  const images = (product.images?.length ? product.images : [product.image]).map(absoluteUrl);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.code,
    mpn: product.code,
    image: images,
    description: product.description,
    category: product.category,
    brand: { "@type": "Brand", name: business.name },
    ...(product.price ? {
      offers: {
        "@type": "Offer",
        url: absoluteUrl(`/shop/${product.id}`),
        priceCurrency: "LKR",
        price: product.price,
        availability: availability[product.stockStatus],
        itemCondition: "https://schema.org/NewCondition",
        seller: { "@type": "Organization", name: business.name },
      },
    } : {}),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: absoluteUrl(item.path) })),
  };
}

export const storeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Store",
      "@id": `${siteUrl}/#store`,
      name: business.name,
      url: siteUrl,
      logo: absoluteUrl("/brand/logo-cropped.png"),
      image: absoluteUrl("/opengraph-image.png"),
      description: business.description,
      telephone: business.phone,
      priceRange: "$$",
      address: { "@type": "PostalAddress", streetAddress: business.streetAddress, addressLocality: business.locality, addressRegion: business.region, addressCountry: business.country },
      areaServed: { "@type": "Country", name: "Sri Lanka" },
      openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "09:00", closes: "19:00" }],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: business.name,
      publisher: { "@id": `${siteUrl}/#store` },
      potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${siteUrl}/shop?q={search_term_string}` }, "query-input": "required name=search_term_string" },
    },
  ],
};
