// File: lib/integrations/search.ts
// Owner: Products   Stories: P6, P8, P10
// All code that talks to Algolia. No other file imports algoliasearch.
//
// - searchProducts({ q, category, page, perPage }) gives back the product ids in order, and the total number of hits
// - replaceAllProducts(products) sends every product to the index (used by scripts/index-products.mjs)
// - updateSearchStock([{ productId, stock }]) updates the stock, without creating products that are missing
// - Search key for searching, admin key for writing. Only on the server, never NEXT_PUBLIC_
// - Every call has a time limit of 3 seconds. If Algolia fails, a SearchUnavailableError is thrown
// - Relative imports only, so a Node script can import this file (no "@/" paths here)

import { algoliasearch } from "algoliasearch";

const TIMEOUT_MS = 3000;

export type SearchProduct = {
  id: number;
  name: string;
  description: string;
  material: string;
  category: string;
  price: number;
  stock: number;
};

export type SearchParams = {
  q: string;
  category?: string;
  page: number; // 1 is the first page
  perPage: number;
};

// Thrown when Algolia is down, too slow, or the keys are missing or wrong.
// The pages catch it and show "Search is not available right now".
export class SearchUnavailableError extends Error {
  constructor(reason: string) {
    super(`Search is not available: ${reason}`);
    this.name = "SearchUnavailableError";
  }
}

function readEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new SearchUnavailableError(`${name} is not set`);
  return value;
}

function indexName() {
  return readEnv("ALGOLIA_INDEX_NAME");
}

// Makes any call stop after 3 seconds (or ms), and turns every error into SearchUnavailableError
async function withTimeout<T>(call: () => Promise<T>, ms = TIMEOUT_MS): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      call(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new SearchUnavailableError(`no answer within ${ms / 1000} seconds`)), ms);
      }),
    ]);
  } catch (error) {
    if (error instanceof SearchUnavailableError) throw error;
    const reason = error instanceof Error ? error.message : "unknown error";
    throw new SearchUnavailableError(reason);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function searchClient() {
  return algoliasearch(readEnv("ALGOLIA_APP_ID"), readEnv("ALGOLIA_SEARCH_API_KEY"));
}

function adminClient() {
  return algoliasearch(readEnv("ALGOLIA_APP_ID"), readEnv("ALGOLIA_ADMIN_API_KEY"));
}

// The record that is saved in Algolia for one product
function toRecord(product: SearchProduct) {
  return {
    objectID: String(product.id),
    name: product.name,
    description: product.description,
    material: product.material,
    category: product.category,
    price: product.price,
    stock: product.stock,
    inStock: product.stock > 0 ? 1 : 0,
  };
}

// P6: searches and returns only the ids, in the order Algolia ranks them.
// The page reads the real rows (price, stock) from the database.
export async function searchProducts({ q, category, page, perPage }: SearchParams) {
  const indexNameValue = indexName();
  const client = searchClient();

  const result = await withTimeout(() =>
    client.searchSingleIndex({
      indexName: indexNameValue,
      searchParams: {
        query: q,
        filters: category ? `category:${category}` : undefined,
        page: page - 1, // Algolia counts pages from 0
        hitsPerPage: perPage,
        attributesToRetrieve: ["objectID"],
      },
    }),
  );

  const ids = result.hits.map((hit) => Number(hit.objectID)).filter((id) => Number.isSafeInteger(id));
  return { ids, total: result.nbHits ?? 0 };
}

// P8: sends every product. Each record uses the product id as objectID, so sending
// the same product again replaces its record: a second run makes no duplicates.
// It does not wait for Algolia to finish indexing, so it returns in a few seconds.
export async function replaceAllProducts(products: SearchProduct[]) {
  const indexNameValue = indexName();
  const client = adminClient();

  await withTimeout(
    () =>
      client.setSettings({
        indexName: indexNameValue,
        indexSettings: {
          searchableAttributes: ["name", "category", "material", "description"],
          attributesForFaceting: ["filterOnly(category)"],
        },
      }),
    15000,
  );

  await withTimeout(() => client.saveObjects({ indexName: indexNameValue, objects: products.map(toRecord) }), 15000);

  return products.length;
}

// P10: the webhook calls this after a paid order. Records that do not exist are not created.
export async function updateSearchStock(updates: { productId: number; stock: number }[]) {
  if (updates.length === 0) return;
  const indexNameValue = indexName();
  const client = adminClient();

  await withTimeout(() =>
    client.partialUpdateObjects({
      indexName: indexNameValue,
      objects: updates.map(({ productId, stock }) => ({
        objectID: String(productId),
        stock,
        inStock: stock > 0 ? 1 : 0,
      })),
      createIfNotExists: false,
    }),
  );
}
