# Stage 2 Products tickets (Alda, Algolia)

## 17: Stock and sold-out products
**Owner:** Products   **User stories:** P9, P10 (the stock functions)   **Blocked by:** 16

### What to build
Every product has a stock in the database. A product with stock 0 is shown as sold out and cannot be bought. This ticket also builds the two stock functions that Orders uses.

- `lib/stock.ts`:
  - `checkStock(items)` returns `{ ok: true }`, or `{ ok: false, problems: [{ productId, name, available }] }`
  - `decrementStock(tx, items)` lowers the stock only where it is enough (`update ... where stock >= quantity`) and returns `[{ productId, stock }]` with the new stock. If any product is short, it throws `NotEnoughStockError`, so the transaction is rolled back
- Product cards and `/products/[id]` show "Sold out" when stock is 0, and the "Add to cart" button is off
- `/cart` marks a sold-out product as sold out. `GET /api/products` also returns `stock`
- `POST /api/orders` calls `checkStock` and answers 409 with the product names and how many are left (Orders ticket 21 uses it)

### Acceptance criteria
- [ ] A product with stock 0 shows "Sold out" on its card and on its page, and its button is off
- [ ] `checkStock` returns the product name and the number left for a product with too little stock
- [ ] `decrementStock` lowers the stock by the quantity, and never below 0
- [ ] `decrementStock` throws `NotEnoughStockError` when one product is short, and no stock is changed for the others in the same call
- [ ] A sold-out product in the cart is marked as sold out
- [ ] A test product named `test-...` with stock 0 gives 409 from `POST /api/orders`

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
  (`tests/sold-out.test.ts`; the test product is removed in `afterAll`)

## 18: Search service and the index script
**Owner:** Products   **User stories:** P8, P10 (the search update)   **Blocked by:** 16

### What to build
All code that talks to Algolia lives in `lib/integrations/search.ts`. No other file imports `algoliasearch`. A script copies every product to the index.

- `searchProducts({ q, category, page, perPage })` returns the product ids in order, and the total number of hits
- `replaceAllProducts(products)` sends every product (`objectID`, `name`, `description`, `material`, `category`, `price`, `stock`, `inStock`)
- `updateSearchStock([{ productId, stock }])` updates stock and `inStock` for existing records only
- Search key for searching, admin key for writing. Both only on the server, never `NEXT_PUBLIC_`
- A time limit of 3 seconds on every call. If Algolia fails, throw `SearchUnavailableError`
- `scripts/index-products.mjs` reads all products from the database and calls `replaceAllProducts`. It is run with `npm run index-products`. Missing or wrong keys stop it with a clear message and change nothing

### Acceptance criteria
- [ ] `npm run index-products` makes one record per product in Algolia (checked in the dashboard)
- [ ] Running it a second time makes no duplicates
- [ ] With a missing or wrong key the script prints a clear message and changes nothing
- [ ] `updateSearchStock` changes `stock` and `inStock` on one record, and does not create a record for an unknown product
- [ ] When Algolia does not answer within 3 seconds, a `SearchUnavailableError` is thrown

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
  (P8 is checked by hand in the Algolia dashboard)

## 19: Page through the products
**Owner:** Products   **User stories:** P7, P1   **Blocked by:** 16

### What to build
`/products` shows 6 products per page, with "Previous", "Next" and "Page 2 of 5" under the list. The page number is in the URL (`?page=2`) and works together with `?category=`. This ticket builds the shared function and the pagination, and does not use Algolia yet.

- `lib/schemas/products.ts`: a Zod schema for `q`, `category` and `page`
- `lib/products.ts`: `listProducts({ q, category, page })` returns `{ products, page, totalPages, total, searchUnavailable }`. With no search word it reads the database with limit and offset
- `components/Pagination.tsx`: a Server Component with links that keep the category (and later the search word) in the URL

### Acceptance criteria
- [ ] `/products` shows at most 6 products and the text "Page 1 of N"
- [ ] `/products?page=2` shows the next products, and "Previous" and "Next" keep the category in the link
- [ ] "Previous" is off on the first page and "Next" is off on the last page
- [ ] `?page=0`, `?page=abc` and a page after the last one show "This page does not exist" with a link to page 1, and do not crash

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
  (`tests/search.test.ts`, the paging part)

## 20: Search for products
**Owner:** Products   **User stories:** P6   **Blocked by:** 18, 19

### What to build
A search box on `/products`. Searching for "lamp" opens `/products?q=lamp`. Algolia gives back the ordered ids, and the database gives the rows, so price and stock are always right. Search, category and page work together.

- `components/SearchBox.tsx`: a small Client Component. Submitting opens `/products?q=...` on page 1 and keeps the category
- `listProducts` asks `searchProducts` for the ids and reads those products from the database in the same order
- If `searchProducts` throws `SearchUnavailableError`, the page shows "Search is not available right now" with a link to all products

### Acceptance criteria
- [ ] `/products?q=lamp` shows the products that match name, description, material or category
- [ ] `/products?q=lamp&category=lighting&page=1` works with all three together
- [ ] A search with no matches shows "No products match your search"
- [ ] A search word longer than 100 characters shows a friendly message and does not crash
- [ ] With a wrong Algolia key, the page shows "Search is not available right now" and does not crash (checked by hand)
- [ ] The price and stock on the page come from the database, never from Algolia

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
  (`tests/search.test.ts`; the search tests only read from Algolia)
