# Orders tickets (Person C)

## 11: Checkout page
**Owner:** Orders   **User stories:** O1   **Blocked by:** 03, 09

### What to build
`/checkout` shows what the customer is about to buy: the cart items and the total, as in the design, and a delivery form with full name, address, postcode and city. The cart comes from `lib/cart.ts` (ticket 07) and the product details from `GET /api/products` (ticket 09). A visitor who is not logged in is sent to `/login?next=/checkout`. An empty cart shows "Your cart is empty" and a link to `/products`. The "Place order" button is added in ticket 12.

### Acceptance criteria
- [ ] `/checkout` shows the cart items, the total and a delivery form (full name, address, postcode, city)
- [ ] If I am not logged in, `/checkout` sends me to `/login?next=/checkout`
- [ ] If the cart is empty, `/checkout` shows "Your cart is empty" and a link to `/products`

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
  (the integration test checks the redirect when logged out and the 200 when logged in as the test customer; the cart content is checked by hand)

## 12: Place an order
**Owner:** Orders   **User stories:** O2   **Blocked by:** 11

### What to build
Clicking "Place order" on `/checkout` sends the form and the cart to `POST /api/orders`. The Route Handler checks the login, checks that every field is filled and that the cart is not empty, reads the prices from the database (never from the browser), and saves the order and its items together, so nothing is half saved. It answers 201 with `{ id }`. The page then clears the cart with `clearCart()` and sends the customer to `/orders/[id]`.

Errors: 401 if not logged in, 400 for an empty cart, an empty field or an unknown product. The form shows "Please fill in all fields" when a field is empty.

### Acceptance criteria
- [ ] Clicking "Place order" with a valid form saves the order with its items, clears the cart and sends me to `/orders/[id]`
- [ ] The prices saved in the order come from the database, not from the browser
- [ ] If a delivery field is empty, the order is not saved and the form shows "Please fill in all fields"

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
  (the integration test, as the test customer, posts an order with a name starting `test-` and checks 201 and the saved total; without a login it checks 401; with an empty field it checks 400. It removes its own order in `afterAll`)

## 13: Order confirmation
**Owner:** Orders   **User stories:** O3   **Blocked by:** 12

### What to build
`/orders/[id]` shows the order number, date, delivery details, the items and the total, as a confirmation. Only the customer who made the order can open it. An order that belongs to someone else, or does not exist, shows the 404 page. A visitor who is not logged in is sent to `/login`.

### Acceptance criteria
- [ ] `/orders/[id]` shows the order number, date, delivery details, items and total
- [ ] If the order belongs to another customer or does not exist, the page shows the 404 page

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
  (the integration test creates an order as the test customer and checks the page shows it, and checks an order id that does not exist gives 404)

## 14: Order history
**Owner:** Orders   **User stories:** O4   **Blocked by:** 10, 12

### What to build
A Server Component `components/OrderHistory.tsx` takes a `userId`, reads that customer's orders through `lib/db.ts` and lists them newest first with number, date, total and status. Each order links to `/orders/[id]`. With no orders it shows "No orders yet". Users places it on `/profile` (ticket 10 left room for it).

### Acceptance criteria
- [ ] The order history on `/profile` lists my orders, newest first, with number, date, total and status
- [ ] Each order links to `/orders/[id]`
- [ ] If I have no orders, it shows "No orders yet"

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
  (the integration test creates an order as the test customer and checks that `/profile` shows its number; "No orders yet" is checked by hand with a freshly registered account)