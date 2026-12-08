// File: tests/checkout.test.ts
// Owner: Orders   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// Tests for starting the payment.
//
// - O2: POST /api/orders without a login gives 401, an empty field gives 400, not enough stock gives 409
// - O2: a valid order is saved as pending and the answer has a Stripe url (test mode, no money moves)
// - O3: a pending order shows 'We are confirming your payment', someone else's order gives 404, and opening the page does not change the status

import { test } from "vitest";

test.todo("O2: POST /api/orders without a login gives 401, an empty field gives 400, not enough stock gives 409");
test.todo("O2: a valid order is saved as pending and the answer has a Stripe url (test mode, no money moves)");
test.todo("O3: a pending order shows 'We are confirming your payment', someone else's order gives 404, and opening the page does not change the status");
