// File: tests/confirmation-email.test.ts
// Owner: Customers   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// Tests for the order confirmation.
//
// - C1: after the webhook has paid an order, confirmation_sent_at is set, and a second webhook call does not change it
// - C2: resend gives 200, a second try right after gives 429, someone else's order gives 404, an unpaid order gives 404
// - Set EMAIL_TEST_RECIPIENT=delivered@resend.dev, so no real email is sent

import { test } from "vitest";

test.todo("C1: after the webhook has paid an order, confirmation_sent_at is set, and a second webhook call does not change it");
test.todo("C2: resend gives 200, a second try right after gives 429, someone else's order gives 404, an unpaid order gives 404");
test.todo("Set EMAIL_TEST_RECIPIENT=delivered@resend.dev, so no real email is sent");
