import type { Entry } from "./content";

export const productImageLimit = 4;

// Main image stays first for existing products, listings and order snapshots.
export function productImages(
  product: Pick<Entry, "image" | "data">,
): string[] {
  const extra = Array.isArray(product.data?.images) ? product.data.images : [];
  return [
    ...new Set(
      [product.image, ...extra]
        .filter(
          (image): image is string =>
            typeof image === "string" && image.trim().length > 0,
        )
        .map((image) => {
          const src = image.trim();
          // These two supplied files are byte-identical, not different views.
          return src === "/images/products/kitchen-towel-2.webp"
            ? "/images/products/kitchen-towel-1.webp"
            : src;
        }),
    ),
  ].slice(0, productImageLimit);
}
