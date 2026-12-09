# Stage 2 Customers tickets (Linn, Resend)

## 25: Send the order confirmation
**Owner:** Customers   **User stories:** C1   **Blocked by:** 16

### What to build
`sendOrderConfirmation(orderId, kind)` sends the email with Resend. The webhook (ticket 23) calls it.

- `lib/integrations/email.ts`: `sendOrderConfirmation(orderId, kind)` where `kind` is `"automatic"` or `"resend"`. Calls `POST https://api.resend.com/emails` with `fetch`, an `Authorization` header and an `Idempotency-Key`. Automatic: `order-confirmation-<orderId>`. Resend: a new random key every time. If `EMAIL_TEST_RECIPIENT` is set it is used instead of the customer's address. A time limit of 8 seconds, then `EmailUnavailableError`
- `lib/order-email.ts`: `getOrderEmail(orderId)` reads the order, its items, the total, the delivery address and the customer's email (from `auth.users`) and returns `{ to, subject, html, text }`. Text from the database is made safe in the HTML
- The address always comes from the database, never from the browser
- `lib/schemas/customers.ts`: Zod schema for the order id
- It sets `orders.confirmation_sent_at` when an email is sent

### Acceptance criteria
- [x] The email has the order number, the products, the quantities, the total and the delivery address
- [x] The email goes to the customer's address on the order, or to `EMAIL_TEST_RECIPIENT` when it is set
- [x] A name with `<script>` in the delivery details is shown as text and not run
- [x] The same order gets one automatic email, even if the webhook runs twice (same idempotency key)
- [x] If Resend is down or takes longer than 8 seconds, `EmailUnavailableError` is thrown and the caller can log it

### Done when
- [x] Every criterion passes, checked by hand, and the tests and the build pass
  (`tests/confirmation-email.test.ts` with `EMAIL_TEST_RECIPIENT=delivered@resend.dev`; remove it before the demo)

## 26: The resend route
**Owner:** Customers   **User stories:** C2   **Blocked by:** 25

### What to build
`POST /api/orders/[id]/resend-confirmation` sends the confirmation again.

- Check the login with `getCurrentUser()` and the id with Zod
- Someone else's order, a missing order and an order that is not paid all give 404
- Add `orders.confirmation_attempted_at`, separate from `confirmation_sent_at`. The former is the rate-limit reservation; the latter records when an email was actually sent
- In one SQL statement, reserve an attempt by setting `confirmation_attempted_at = now()` only if it is empty or more than 1 minute old. If nothing changed: 429 with `{ retryAfterSeconds }`
- Send with `sendOrderConfirmation(orderId, "resend")`. On success, set `confirmation_sent_at` and answer 200 `{ sentAt }`
- If Resend definitively confirms it did not accept the email, release the reservation so the customer can retry immediately. If the result is uncertain (for example, a timeout or lost response), keep the reservation for one minute to avoid a possible duplicate. In either failure case, answer 502

### Acceptance criteria
- [x] The owner of a paid order gets 200, `confirmation_sent_at` is updated, and `confirmation_attempted_at` reserves the send
- [x] A second try within one minute gives 429 with `retryAfterSeconds`, and no second email is sent (also with two requests at the same time)
- [x] Someone else's order, a missing order and an unpaid order give 404
- [x] Without a login the answer is 401
- [x] Every try uses its own idempotency key
- [x] If Resend definitively rejects the request without accepting the email, the answer is 502 and the customer can try again at once
- [x] If Resend's outcome is uncertain, the answer is 502 but the one-minute reservation remains, so an immediate retry gets 429

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass

## 27: The "Send again" button
**Owner:** Customers   **User stories:** C2   **Blocked by:** 26, 22

### What to build
`components/ResendConfirmationButton.tsx` takes `orderId`. Orders places it in `OrderHistory` on paid orders only.

- Click: "Sending...", then "Sent"
- 429: shows how many seconds to wait
- 502: shows "We could not send the email right now" and the button works again

### Acceptance criteria
- [x] Paid orders have the button and other orders do not
- [x] Clicking it sends the email and the button shows "Sent"
- [x] A second click within one minute shows the seconds to wait
- [x] When the email service is down, the page shows "We could not send the email right now" and does not crash

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
