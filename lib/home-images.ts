// Photos for the home page. This file is written by "npm run home-images",
// which looks in public/images/home/ for hero.jpg, lighting.jpg, furniture.jpg, textiles.jpg, decor.jpg and tableware.jpg.
// A photo that is null shows an illustration instead.
export const homeImages: Record<"hero" | "lighting" | "furniture" | "textiles" | "decor" | "tableware", string | null> = {
  hero: "/images/home/hero.jpg",
  lighting: "/images/home/lighting.jpg",
  furniture: "/images/home/furniture.jpg",
  textiles: "/images/home/textiles.jpg",
  decor: "/images/home/decor.jpg",
  tableware: "/images/home/tableware.jpg",
};
