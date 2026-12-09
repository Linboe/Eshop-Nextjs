// File: tests/search-adapter.test.ts
// Owner: Products   Stories: P8, P6
// Tests for lib/integrations/search.ts that need no Algolia account and no dev server.
//
// - Missing keys give a SearchUnavailableError and not a crash
// - A wrong app id gives a SearchUnavailableError within a few seconds
// - updateSearchStock with an empty list does nothing

import { afterEach, expect, test } from "vitest";
import { searchProducts, SearchUnavailableError, updateSearchStock } from "../lib/integrations/search";

const saved = { ...process.env };

afterEach(() => {
  process.env = { ...saved };
});

test("searchProducts without keys throws SearchUnavailableError", async () => {
  delete process.env.ALGOLIA_APP_ID;
  delete process.env.ALGOLIA_SEARCH_API_KEY;
  delete process.env.ALGOLIA_INDEX_NAME;
  await expect(searchProducts({ q: "lamp", page: 1, perPage: 6 })).rejects.toBeInstanceOf(SearchUnavailableError);
});

test("searchProducts with a wrong app id throws SearchUnavailableError in a few seconds", async () => {
  process.env.ALGOLIA_APP_ID = "WRONGAPPID";
  process.env.ALGOLIA_SEARCH_API_KEY = "wrong";
  process.env.ALGOLIA_INDEX_NAME = "test-wrong-index";
  const started = Date.now();
  await expect(searchProducts({ q: "lamp", page: 1, perPage: 6 })).rejects.toBeInstanceOf(SearchUnavailableError);
  expect(Date.now() - started).toBeLessThan(5000);
}, 10000);

test("updateSearchStock with an empty list does nothing and needs no keys", async () => {
  delete process.env.ALGOLIA_ADMIN_API_KEY;
  await expect(updateSearchStock([])).resolves.toBeUndefined();
});
