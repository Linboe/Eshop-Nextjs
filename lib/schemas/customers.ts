// File: lib/schemas/customers.ts
// Owner: Customers   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// Zod schemas for the resend route.
//
// - The order id in the URL: a whole number above 0

import { z } from "zod";

export const orderIdSchema = z.coerce.number().int().positive();
