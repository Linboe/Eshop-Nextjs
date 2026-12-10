## Ticket 21: Start the payment

> /implement ticket 21

**The answer:** Went well.

**Changes:** The first checkout tests got 502 until `STRIPE_SECRET_KEY` was in `.env` and the dev server was restarted. After that, paying with the test card landed on `/orders/70`, and cancelling at Stripe kept the cart. The focused tests, lint and build passed. A full `npm test` can fail with 401 if it runs at the same time as the logout test, because that signs out the shared test user. Running the files one at a time passes.

## Ticket 22: Order status and order history

> /implement ticket 22

**The answer:** Went well.

**Changes:** A pending order shows "We are confirming your payment", and after 30 seconds "Still confirming, check your order history later". A paid order empties the cart once. A cancelled order does not, and links back to the cart. Someone else's order is a 404. The history is newest first, and only paid orders show "Send again". The button does not send an email yet (ticket 27). Tests, lint and build passed.

## Ticket 23: The payment webhook

> /implement ticket 23

**The answer:** Went well for the webhook. A payment in the browser stays pending, because Stripe cannot call localhost.

**Changes:** `tests/webhook.test.ts` signs its own events. A bad signature is 400. A signed completed event sets the order to paid, sets `paid_at` and lowers the stock once. The same event again changes nothing. If saving the order fails, the answer is 500 and nothing is half saved. Email and search are not built yet, so those calls throw, the error is logged, and the answer is still 200. Order 88 was marked paid by posting a signed event locally after Stripe showed the payment as paid.

## Ticket 24: Expired payments and products that run out

> /implement ticket 24

**The answer:** Went well.

**Changes:** A signed expired event cancels a pending order and leaves a paid order as it is. If the stock is too low, the order is cancelled, the stock stays the same, no email or search update is sent, and the answer is 200. A refund that Stripe refuses is logged and the answer is still 200. A real test payment of 100 kr was refunded through the webhook, and Stripe reported the refund as succeeded. The test order was removed afterwards. `npm test` (41 passed, 6 todo), lint and build passed. Not committed yet.
