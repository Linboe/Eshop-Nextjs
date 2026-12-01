export const categories = [
  { slug: "lighting", name: "Lighting" },
  { slug: "furniture", name: "Furniture" },
  { slug: "textiles", name: "Textiles" },
  { slug: "decor", name: "Decor" },
  { slug: "tableware", name: "Tableware" },
];

export function isCategory(value: string | undefined): value is string {
  return categories.some((c) => c.slug === value);
}

export function categoryName(slug: string) {
  return categories.find((c) => c.slug === slug)?.name ?? slug;
}
