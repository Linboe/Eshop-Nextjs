# PRD: Cozy Co

## The product

Cozy Co is an online shop for interior and design: lighting, furniture, textiles, decor and tableware. A visitor can search and page through the products, filter by category, open a product and fill a cart. A customer who has registered and logged in can pay with a test card at Stripe, see if the payment went through, get an order confirmation by email, send it again from the order history, and see their profile. Stripe runs in test mode only, so no real payment is made.

## Users

| Who | What they can do |
| --- | --- |
| Visitor (not logged in) | See products, search, page through the results, filter by category, open a product and see if it is sold out, use the cart, register, log in |
| Customer (logged in) | Everything a visitor can, plus go to checkout, pay with a test card at Stripe, see the status of their own orders, see their profile and order history, send an order confirmation again, log out |
| Stripe (a service) | Calls the webhook when a payment is completed or runs out of time |

## Pages

| URL | What it shows | Who can see it |
| --- | --- | --- |
| `/` | Home page: hero, categories, featured products | Everyone |
| `/products` | Products, 6 per page. `?q=` is the search word, `?category=` the filter and `?page=` the page number | Everyone |
| `/products/[id]` | One product with an "Add to cart" button (off for sold-out products) | Everyone |
| `/cart` | The cart: items, quantities, total | Everyone |
| `/register` | Registration form | Visitor |
| `/login` | Login form | Visitor |
| `/checkout` | Cart summary and delivery form. "Pay" sends the customer to Stripe's payment page | Customer (visitors are sent to `/login`) |
| `/orders/[id]` | The status of one order (pending, paid or cancelled), its items and delivery details. Never changes the status | Customer who owns the order |
| `/profile` | Name, email and order history, with "Send again" on paid orders | Customer (visitors are sent to `/login`) |

## User stories

### Products (P)

**P1. Browse products**
As a visitor, I want to see the products, so that I can find something I like.
- [ ] `/products` shows products with image, name, category and price in SEK, 6 per page (see P7)
- [ ] If the database has no products, the page shows "No products yet" and does not crash

**P2. Filter by category**
As a visitor, I want to filter products by category, so that I only see what I am looking for.
- [ ] `/products?category=lighting` shows only Lighting products
- [ ] The category links on the page (All, Lighting, Furniture, Textiles, Decor, Tableware) change the list
- [ ] `/products?category=unknown` shows "No products in this category" and does not crash

**P3. Open a product**
As a visitor, I want to open a product, so that I can read about it before I buy.
- [ ] `/products/[id]` shows image, name, category, price, description and material
- [ ] `/products/999999` (a product that does not exist) shows the 404 page

**P4. Add to cart**
As a visitor, I want to add a product to my cart, so that I can buy it later.
- [ ] Clicking "Add to cart" on a product page adds the product, and the cart count in the header goes up
- [ ] Adding the same product again increases its quantity instead of adding a second row
- [ ] If the saved cart is broken (not valid data), it is treated as an empty cart and nothing crashes

**P5. See and edit the cart**
As a visitor, I want to see and change my cart, so that I can check what I am about to buy.
- [ ] `/cart` shows each item with image, name, price, quantity and the total
- [ ] I can increase or decrease the quantity (never below 1) and remove an item, and the total updates
- [ ] If the cart is empty, `/cart` shows "Your cart is empty" and a link to `/products`

**P6. Search for products**
As a visitor, I want to search for products, so that I can find what I am looking for quickly.
- [ ] `/products` has a search box. Searching for "lamp" opens `/products?q=lamp` and shows the products that match name, description, material or category
- [ ] Search and the category filter work together (`/products?q=lamp&category=lighting`)
- [ ] A search with no matches shows "No products match your search"
- [ ] If the search service is not available, the page shows "Search is not available right now" with a link to all products, and does not crash

**P7. Page through the products**
As a visitor, I want to move between pages of products, so that the list is easy to read.
- [ ] `/products` shows 6 products per page, with "Previous", "Next" and "Page 2 of 5" under the products
- [ ] The page number is in the URL (`?page=2`) and works together with the search word and the category
- [ ] "Previous" is off on the first page and "Next" is off on the last page
- [ ] A page number that is not a whole number above 0, or a page after the last one, shows "This page does not exist" with a link to page 1

**P8. Send the products to the search service**
As the shop, I want all products copied to the search service, so that search finds them.
- [ ] A script sends every product to the search service, and running it again does not make duplicates
- [ ] Search results always show the price and stock from the database, never from the search service
- [ ] If the keys are missing or wrong, the script stops with a clear message and changes nothing

**P9. Sold-out products can not be bought**
As a customer, I want to see which products are sold out, so that I do not try to buy them.
- [ ] A product with stock 0 shows "Sold out" on its card and on its page, and its "Add to cart" button is off
- [ ] The checkout checks the stock in the database. If a product in the cart has too little stock, no order is created and the customer sees the product name and how many are left
- [ ] A product that is sold out is marked as sold out in the cart too

**P10. The stock goes down when an order is paid**
As the shop, I want the stock to go down when an order is paid, so that products that run out can not be bought.
- [ ] When the webhook marks an order as paid, the stock of every product in the order goes down by the ordered quantity, in the same transaction
- [ ] The new stock is sent to the search service afterwards. If that fails, the error is logged, the order stays paid and the webhook still answers 200
- [ ] The stock never goes below 0. If it is too low, nothing is saved and the order is handled as in O8

### Users (U)

**U1. Register**
As a visitor, I want to register an account, so that I can place orders.
- [ ] `/register` has full name, email and password, and a valid form creates the account and logs me in
- [ ] After registering I am sent to `/profile`
- [ ] If the email is already registered, the form shows "This email is already in use" and no second account is made

**U2. Log in**
As a customer, I want to log in, so that I can order and see my history.
- [ ] `/login` with a correct email and password logs me in and sends me to `/profile`
- [ ] If the page was opened from a protected page (`?next=/checkout`), I am sent back there after logging in
- [ ] A wrong email or password shows "Wrong email or password" and I stay logged out

**U3. Log out**
As a customer, I want to log out, so that nobody else can use my account on this device.
- [ ] A "Log out" button is shown in the header when logged in, and a "Log in" link when not
- [ ] After logging out I am sent to `/`, and opening `/profile` sends me to `/login`

**U4. Profile page**
As a customer, I want a profile page, so that I can see my account details.
- [ ] `/profile` shows my full name and email
- [ ] `/profile` also shows my order history (see O4)
- [ ] If I am not logged in, `/profile` sends me to `/login`

**U5. Forgot password**
As a customer, I want to choose a new password if I have forgotten mine, so that I can log in again.
- [ ] `/login` has a "Forgot password?" link to `/forgot-password`
- [ ] Entering an email sends a link to choose a new password. An unknown email gets the same answer, so nobody can see which emails have accounts
- [ ] The link opens `/reset-password`, where I type the new password twice (at least 8 characters) and am sent to `/profile`
- [ ] An old or used link shows "The link has expired" and a way to ask for a new one

### Orders (O)

**O1. Checkout page**
As a customer, I want to review my cart before I pay, so that I know what I am paying.
- [ ] `/checkout` shows the cart items, the total and a delivery form (full name, address, postcode, city)
- [ ] If I am not logged in, `/checkout` sends me to `/login?next=/checkout`
- [ ] If the cart is empty, `/checkout` shows "Your cart is empty" and a link to `/products`

**O2. Start the payment**
As a customer, I want to pay for my order, so that the shop can send me the products.
- [ ] Clicking "Pay" with a valid form saves the order as pending with its items, and sends me to Stripe's payment page
- [ ] The prices and the total are read from the database, never from the browser
- [ ] If a delivery field is empty, nothing is saved and the form shows "Please fill in all fields"
- [ ] If Stripe is not available, the order is set to cancelled and I see "Payment is unavailable right now, please try again"

**O3. See if the payment went through**
As a customer, I want to see the status of my order, so that I know if my payment went through.
- [ ] `/orders/[id]` shows the order number, date, delivery details, items, total and status
- [ ] A pending order shows "We are confirming your payment" and the page checks again every 2 seconds for up to 30 seconds. After that it shows "Still confirming, check your order history later"
- [ ] A paid order shows a confirmation and the cart is emptied. A cancelled order shows "The payment was cancelled" and a link to the cart
- [ ] If the order belongs to another customer or does not exist, the page shows the 404 page
- [ ] Opening the page never changes the status of an order

**O4. Order history**
As a customer, I want to see my earlier orders, so that I can remember what I bought.
- [ ] The order history on `/profile` lists my orders, newest first, with number, date, total and status (pending, paid or cancelled)
- [ ] Each order links to `/orders/[id]`
- [ ] If I have no orders, it shows "No orders yet"

**O5. Pay with a test card at Stripe**
As a customer, I want to pay with a card, so that my order is paid.
- [ ] Stripe's payment page accepts the test card 4242 4242 4242 4242 with any future date and any 3 digits, and sends me to `/orders/[id]` afterwards
- [ ] If I cancel at Stripe, I come back to `/cart` and all my items are still in the cart
- [ ] The shop only works with Stripe test keys. With any other key, "Pay" shows "Payment is unavailable right now, please try again" and no payment is started

**O6. The payment webhook**
As the shop, I want Stripe to tell us when a payment is done, so that the order is marked as paid.
- [ ] `POST /api/webhooks/stripe` with a missing or wrong signature answers 400 and changes nothing
- [ ] A correctly signed "checkout.session.completed" sets the pending order to paid
- [ ] The same event sent twice changes the order once: no second stock decrease, no second email and no second update of the search service
- [ ] The order is marked as paid and the stock goes down in one transaction. If it fails, the webhook answers 500, so Stripe tries again
- [ ] If the email or the search update fails, the error is logged and the webhook still answers 200. A failed email does not stop the search update

**O7. Payments that run out of time**
As the shop, I want unpaid orders to be cancelled when the time runs out, so that old orders do not stay pending.
- [ ] A payment page is open for 30 minutes
- [ ] A signed "checkout.session.expired" sets the matching pending order to cancelled
- [ ] An order that is already paid is never changed by an expired event

**O8. A product runs out while the customer pays**
As a customer, I want my money back if the product ran out while I was paying, so that I do not pay for something I can not get.
- [ ] If the stock is too low when the webhook handles a payment, the order is set to cancelled, the stock is not changed and the payment is refunded through Stripe
- [ ] The webhook answers 200 (Stripe must not try again), and no email and no search update is sent
- [ ] If the refund fails, the error is logged, so that someone can refund by hand

### Customers (C)

**C1. Order confirmation by email**
As a customer, I want an email when my order is paid, so that I have a receipt.
- [ ] When the webhook marks an order as paid, one email is sent with the order number, the products, the quantities, the total and the delivery address
- [ ] The email goes to the address of the customer on the order, read from the database. It never comes from the browser
- [ ] The same order gets only one automatic email, even if Stripe calls the webhook twice
- [ ] If the email service is down or too slow, the error is logged and the order stays paid

**C2. Send the confirmation again**
As a customer, I want to send the confirmation again from my order history, so that I can find it if I lost it.
- [ ] Paid orders have a "Send again" button in the order history. Other orders do not
- [ ] Clicking it sends the email and the button shows "Sent". The database remembers when the email was last sent
- [ ] A second try within one minute gives 429, and the page says how many seconds to wait
- [ ] Someone else's order, a missing order and an order that is not paid all give 404
- [ ] Every try gets its own idempotency key
- [ ] If the email service is down, the customer sees "We could not send the email right now" and can try again

## The API

Pages read the database through `lib/db.ts` and the search service through `lib/integrations/search.ts`. The API exists for what writes data, for what a Client Component needs from the server, and for what Stripe calls. There is no admin route, because there is no admin panel.

| Method | Route | Takes | Who may call it | Status codes |
| --- | --- | --- | --- | --- |
| GET | `/api/products?ids=1,2,3` | Comma-separated product ids | Everyone | 200 list of products; 400 if `ids` is missing or not numbers |
| POST | `/api/auth/register` | `{ email, password, fullName }` | Visitor | 201 account created and logged in; 400 invalid input (password under 8 characters, empty name); 409 email already in use |
| POST | `/api/auth/login` | `{ email, password }` | Visitor | 200 logged in; 401 wrong email or password |
| POST | `/api/auth/forgot-password` | `{ email }` | Visitor | 200 always for a valid email (also when no account has it); 400 not a valid email; 429 too many emails |
| POST | `/api/auth/update-password` | `{ password }` | Customer (logged in by the email link) | 200 saved; 400 under 8 characters or refused; 401 not logged in |
| POST | `/api/auth/logout` | nothing | Customer | 204 logged out |
| POST | `/api/orders` | `{ fullName, address, postcode, city, items: [{ productId, quantity }] }` | Customer | 201 `{ id, url }` where url is Stripe's payment page; 400 empty cart, empty field or unknown product; 401 not logged in; 409 not enough stock, with the products and how many are left; 502 Stripe is not available (the order is set to cancelled) |
| POST | `/api/webhooks/stripe` | The raw body and the `Stripe-Signature` header | Stripe | 200 handled or ignored; 400 wrong or missing signature; 500 the transaction failed (Stripe tries again) |
| POST | `/api/orders/[id]/resend-confirmation` | nothing | Customer who owns the paid order | 200 `{ sentAt }`; 404 not the customer's order, missing or not paid; 429 less than a minute since the last email, with `{ retryAfterSeconds }`; 502 the email service is not available |

## Touchpoints

| What | Who builds it | Who uses it | The agreement |
| --- | --- | --- | --- |
| Cart in the browser | Products (P4, P5) | Orders (O1, O2, O3) | Saved in `localStorage` under the key `cart` as JSON: `[{ "productId": number, "quantity": number }]`. Products provides `clearCart()` in `lib/cart.ts`. The order page calls it when the order is paid |
| Current user | Users (U2) | Orders, Customers, header | `getCurrentUser()` in `lib/auth.ts` returns `{ id, email }` or `null`. Never trust a user id sent from the browser |
| Order history on the profile page | Orders (O4) | Users (U4) | Orders builds the Server Component `components/OrderHistory.tsx` that takes `userId`. Users places it on `/profile` |
| "Send again" button | Customers (C2) | Orders | Customers builds `components/ResendConfirmationButton.tsx` that takes `orderId`. Orders places it in `OrderHistory` on paid orders only |
| Database changes for stage 2 | Everyone, first | Everyone | `db/setup.sql`: see `docs/ER.md` (stock, order statuses, Stripe session, paid time, last email time) |
| The integration files | Each role owns one | The rest of the app | `lib/integrations/search.ts` (Products), `payment.ts` (Orders), `email.ts` (Customers). Only these files talk to the services. No other file imports `algoliasearch` or `stripe` |
| Stock check | Products | Orders (checkout) | `checkStock(items)` returns `{ ok: true }`, or `{ ok: false, problems: [{ productId, name, available }] }` |
| Stock goes down | Products | Orders (webhook transaction) | `decrementStock(tx, items)` lowers the stock only where it is enough, and returns `[{ productId, stock }]` with the new stock. If any product is short it throws `NotEnoughStockError` |
| New stock to search | Products | Orders (webhook) | `updateSearchStock([{ productId, stock }])` in `search.ts`. Throws if the service fails, and the webhook logs it |
| Confirmation email | Customers | Orders (webhook), the resend route | `sendOrderConfirmation(orderId, kind)` in `email.ts`, where `kind` is `"automatic"` or `"resend"`. It reads the address, the items and the total from the database. It throws if the sending fails |
| Mark the order as paid | Orders | The webhook | `markOrderPaid(orderId)` returns `{ status: "paid", stock }`, `{ status: "already-processed" }` or `{ status: "out-of-stock" }` |
| The webhook | Orders (O6, O7, O8) | Stripe | Steps: 1 check the signature (Orders), 2 mark paid and lower the stock in one transaction (Orders and Products), 3 send the email (Customers), 4 update the search service (Products), 5 answer 200. Steps 3 and 4 only run if step 2 changed the order |

Build order:

1. Everyone, first: the stage 2 setup. Libraries (`zod`, `stripe`, `algoliasearch`), the database changes, `.env.example` with all new names (no values), and the three integration files with the function names and types above.
2. In parallel: Products builds the stock in the database and the pages (P9), `checkStock`, `decrementStock` and `updateSearchStock`. Customers builds `sendOrderConfirmation` (C1). Orders builds checkout, the pending order and Stripe's payment page (O2, O5).
3. Orders builds the webhook (O6) and connects the three functions. Then O7 and O8.
4. Last: search and paging (P6, P7), the script for the search service (P8), the order status page (O3) and the "Send again" button (C2).

## Testing

Integration tests (Vitest, against `npm run dev`) check:
- P1, P2, P3, P6, P7: fetch the pages by URL (`?q=`, `?category=`, `?page=`, a bad page number) and check the status and the text, including the 404 and the empty states. Search tests only read from the search service
- P4, P5: manual in the browser, because the cart lives in `localStorage`
- P8: manual. Run the script, look at the index in the Algolia dashboard, and run it again
- P9: the tests make their own product (named `test-…`) with stock 0, and check "Sold out" on its page and 409 from `POST /api/orders`
- U1, U2, U3, U4: as in stage 1
- O1, O2, O3: logged out and logged in, a pending order made directly in the database, someone else's order (404), and that opening the page does not change the status. `POST /api/orders` is checked for 401, 400, 409 and 201 (it creates a Stripe test session, no money is moved)
- O5: manual in the browser with the Stripe test card, and a cancelled payment
- O6, O7, O8, P10: the tests sign their own events with Stripe's test-header function and the local webhook secret. The tests make their own product and a pending order (named `test-…`), send the event twice, and check the database: one status change, one stock decrease. A wrong signature gives 400. For O8 the order is cancelled and the answer is 200. The refund itself is checked by hand
- C1, C2: the emails go to the Resend test address given in `EMAIL_TEST_RECIPIENT`, so no real email is sent. The tests check the database: one automatic email, and 200, then 429, then 404 for someone else's order and for an unpaid order from the resend route

All tests only touch rows they made themselves, named `test-…`, and remove them in `afterAll`.

## Out of scope

- Admin panel (and an admin route that answers 401 without an admin)
- Real payment: Stripe runs in test mode only
- Stripe's embedded payment form (we use Stripe's own payment page)
- Reserving stock while a customer pays, partial refunds and returns
- Product variants (color, size), reviews, wishlist
- Autocomplete and search suggestions
- Saved delivery addresses, email confirmation of new accounts
- Other emails than the order confirmation

## Open questions

- The cart is saved in the browser (`localStorage`), so visitors can shop without an account
- Resend without our own domain can only send to the address of the Resend account. For the demo we need a customer with that address, and we must remove `EMAIL_TEST_RECIPIENT` first
- On Vercel Stripe needs its own webhook that points to the Vercel address, with its own `STRIPE_WEBHOOK_SECRET`
- If the group builds an admin panel, its routes must answer 401 without a logged-in admin
