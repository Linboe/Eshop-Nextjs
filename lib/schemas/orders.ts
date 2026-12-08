// File: lib/schemas/orders.ts
// Owner: Orders   Stories: O2   Ticket: 21
// Zod schema for the checkout body.
//
// - fullName, address, postcode and city are not empty
// - items: at least 1 item of { productId: whole number, quantity: 1 to 99 }

import { z } from "zod";

export const checkoutBody = z.object({
  fullName: z.string().trim().min(1),
  address: z.string().trim().min(1),
  postcode: z.string().trim().min(1),
  city: z.string().trim().min(1),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(99),
      }),
    )
    .min(1),
});
