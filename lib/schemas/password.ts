// File: lib/schemas/password.ts
// Owner: Users   Stories: U5
// Zod schemas for "Forgot password?" and the new password.

import { z } from "zod";

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
});

// Supabase allows at most 72 characters (bcrypt)
export const newPasswordSchema = z.object({
  password: z.string().min(8).max(72),
});
