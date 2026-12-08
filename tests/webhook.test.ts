// File: tests/webhook.test.ts
// Owner: Orders   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// Tests for the Stripe webhook. Sign the events yourself with Stripe's test header function and STRIPE_WEBHOOK_SECRET.
//
// - O6: a wrong or missing signature gives 400 and changes nothing
// - O6: the same completed event twice: the order becomes paid once, the stock goes down once, confirmation_sent_at does not change the second time
// - O7: an expired event cancels a pending order, and never changes a paid order
// - O8: not enough stock: the order is cancelled and the answer is 200
// - Make your own product and order named test-... and remove them in afterAll

import { test } from "vitest";

test.todo("O6: a wrong or missing signature gives 400 and changes nothing");
test.todo("O6: the same completed event twice: the order becomes paid once, the stock goes down once, confirmation_sent_at does not change the second time");
test.todo("O7: an expired event cancels a pending order, and never changes a paid order");
test.todo("O8: not enough stock: the order is cancelled and the answer is 200");
test.todo("Make your own product and order named test-... and remove them in afterAll");
