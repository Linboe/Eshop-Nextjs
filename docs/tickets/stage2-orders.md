# Stage 2 Orders tickets (Jenny, Stripe)

## 21: Start the payment
**Owner:** Orders   **User stories:** O1, O2, O5   **Blocked by:** 16, 17

### What to build
"Pay" on `/checkout` saves the order as pending and sends the customer to Stripe's own payment page (Stripe Checkout, test mode). The demo card form from stage 1 is gone.

- `lib/integrations/payment.ts`: `createCheckoutSession({ orderId, items, customerEmail })` returns `{ url, sessionId }`. Prices come from the database, in öre (kronor times 100). The session lasts 30 minutes. `client_reference_id` is the order number. Use an idempotency key. It refuses to start unless `STRIPE_SECRET_KEY` starts with `sk_test_`. A time limit of 10 seconds, then `PaymentUnavailableError`
- `lib/schemas/orders.ts`: a Zod schema for the checkout body
- `lib/orders.ts`: `createPendingOrder(userId, delivery, items)` saves the order and its items as `pending` with prices from the database
- `POST /api/orders`: 401 not logged in, 400 invalid input or unknown product, 409 not enough stock (`checkStock`), 201 `{ id, url }`, 502 if Stripe is down (the order is set to `cancelled`)
- Success goes to `/orders/[id]`, cancel goes back to `/cart` with the cart untouched

### Acceptance criteria
- [ ] A valid order gives 201, a pending order with its items, and a Stripe url
- [ ] The saved prices and total are the ones in the database, even if the browser sends other numbers
- [ ] Without a login the answer is 401, an empty field gives 400 "Please fill in all fields", and not enough stock gives 409
- [ ] The test card 4242 4242 4242 4242 at Stripe leads to `/orders/[id]`
- [ ] Cancelling at Stripe leads to `/cart`, and all items are still there
- [ ] With a key that does not start with `sk_test_`, "Pay" shows "Payment is unavailable right now, please try again" and starts no payment
- [ ] If Stripe is down, the order is `cancelled` and the customer sees the same message

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
  (`tests/checkout.test.ts`; the card payment is checked by hand in the browser)

## 22: Order status page and order history
**Owner:** Orders   **User stories:** O3, O4   **Blocked by:** 21

### What to build
`/orders/[id]` shows the order and its status. It never changes the status.

- A pending order shows "We are confirming your payment". `components/OrderStatus.tsx` (Client Component) refreshes every 2 seconds for up to 30 seconds, then shows "Still confirming, check your order history later"
- A paid order shows the confirmation and calls `clearCart()` once. A cancelled order shows "The payment was cancelled" and a link to `/cart`
- `components/OrderHistory.tsx` shows the status (pending, paid, cancelled). Paid orders get the "Send again" button from ticket 27

### Acceptance criteria
- [ ] The page shows order number, date, delivery details, items, total and status
- [ ] A pending order shows "We are confirming your payment", and after 30 seconds "Still confirming, check your order history later"
- [ ] A paid order empties the cart, and a cancelled order does not
- [ ] Someone else's order, and an order that does not exist, show the 404 page
- [ ] Opening the page never changes the status (checked in the database before and after)
- [ ] The order history lists orders newest first with status, and shows "No orders yet" when there are none

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass

## 23: The payment webhook
**Owner:** Orders   **User stories:** O6, P10, C1   **Blocked by:** 21, 17, 18, 25

### What to build
`POST /api/webhooks/stripe` is where all three roles meet. Steps:

1. Verify the signature with `verifyWebhook` on the raw body. Wrong or missing: 400
2. `checkout.session.completed`: `markOrderPaid(orderId)` in one transaction. It sets `pending` to `paid` (`where status = 'pending'`) and calls `decrementStock`. If the transaction fails, answer 500 so Stripe tries again
3. Only if step 2 changed the order: `sendOrderConfirmation(orderId, "automatic")` (Customers). A failure is logged
4. Only if step 2 changed the order: `updateSearchStock(stock)` (Products). A failure is logged, and it runs even if the email failed
5. Answer 200

`markOrderPaid` returns `{ status: "paid", stock }`, `{ status: "already-processed" }` or `{ status: "out-of-stock" }`.

### Acceptance criteria
- [ ] A wrong or missing signature gives 400 and changes nothing
- [ ] A signed completed event sets the pending order to `paid`, sets `paid_at`, and lowers the stock
- [ ] The same event sent twice changes the order once: one stock decrease, one email, one search update
- [ ] If the email fails, the order stays `paid`, the search update still runs, and the answer is 200
- [ ] If the search update fails, the order stays `paid` and the answer is 200
- [ ] If the transaction fails, the answer is 500 and nothing is half saved

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
  (`tests/webhook.test.ts`; the tests sign their own events with `STRIPE_WEBHOOK_SECRET`)

## 24: Expired payments and products that run out
**Owner:** Orders   **User stories:** O7, O8   **Blocked by:** 23

### What to build
Two more cases in the webhook.

- `checkout.session.expired` sets the matching pending order to `cancelled`. A paid order is never changed
- Out of stock while the customer pays: `markOrderPaid` returns `out-of-stock`. The order is set to `cancelled`, the stock is not changed, the payment is refunded with `refundPayment`, and the answer is 200. No email and no search update
- If the refund fails, the error is logged so someone can refund by hand

### Acceptance criteria
- [ ] An expired event cancels a pending order and never changes a paid order
- [ ] When the stock is too low, the order is `cancelled`, the stock is unchanged, and the answer is 200
- [ ] In that case no email and no search update is sent
- [ ] A failed refund is logged and the answer is still 200

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
  (the refund itself is checked by hand in the Stripe dashboard)
