// Finds the home page photos in public/images/home and writes lib/home-images.ts.
import { existsSync, readdirSync, writeFileSync } from "node:fs";

const names = ["hero", "lighting", "furniture", "textiles", "decor", "tableware"];
const folder = "public/images/home";
const files = existsSync(folder) ? readdirSync(folder) : [];

const lines = names.map((name) => {
  const file = files.find((f) => f.toLowerCase().replace(/\.(jpe?g|png|webp|avif)$/, "") === name);
  console.log(file ? "found  " : "missing", name, file ?? "");
  return `  ${name}: ${file ? JSON.stringify("/images/home/" + file) : "null"},`;
});

const type = names.map((n) => JSON.stringify(n)).join(" | ");
writeFileSync(
  "lib/home-images.ts",
  `// Photos for the home page. This file is written by "npm run home-images",
// which looks in public/images/home/ for hero.jpg, lighting.jpg, furniture.jpg, textiles.jpg, decor.jpg and tableware.jpg.
// A photo that is null shows an illustration instead.
export const homeImages: Record<${type}, string | null> = {
${lines.join("\n")}
};
`,
);
console.log("Wrote lib/home-images.ts");
