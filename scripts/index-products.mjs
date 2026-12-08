// File: scripts/index-products.mjs
// Owner: Products   Stories: P8
// Sends all products to Algolia. Run with: npm run index-products
//
// - Reads every product from the database and calls replaceAllProducts, so running it twice makes no duplicates
// - Missing or wrong keys stop it with a clear message and change nothing
// - Needs Node 22.6 or newer, because it imports lib/integrations/search.ts directly

import postgres from "postgres";
import { replaceAllProducts, SearchUnavailableError } from "../lib/integrations/search.ts";

const required = ["DATABASE_URL", "ALGOLIA_APP_ID", "ALGOLIA_ADMIN_API_KEY", "ALGOLIA_INDEX_NAME"];
const missing = required.filter((name) => !process.env[name]);
if (missing.length > 0) {
  console.error(`Missing in .env: ${missing.join(", ")}. Nothing was changed.`);
  process.exit(1);
}

const sql = postgres(process.env.DATABASE_URL, { prepare: false });

try {
  const products = await sql`
    select id::int as id, name, description, material, category, price, stock
    from products
    order by id
  `;

  if (products.length === 0) {
    console.error("There are no products in the database. Nothing was changed.");
    process.exit(1);
  }

  const count = await replaceAllProducts(products);
  console.log(`Done: ${count} products are now in the index "${process.env.ALGOLIA_INDEX_NAME}".`);
} catch (error) {
  if (error instanceof SearchUnavailableError) {
    console.error(`${error.message}. Check the Algolia keys and the index name in .env..`);
  } else {
    console.error("Could not read the products from the database:", error instanceof Error ? error.message : error);
  }
  process.exitCode = 1;
} finally {
  await sql.end();
}
