// File: tests/password-reset.test.ts
// Owner: Users   Stories: U5
// Tests for "Forgot password?". The email itself is checked by hand, because Supabase
// only sends a few emails per hour. These tests never send an email or change a password.
//
// - An unknown email gets 200, the same answer as a known one
// - A bad email gets 400
// - A new password without a login gets 401, and a too short password gets 400
// - /reset-password without a login says the link has expired
// - /auth/confirm with a bad link goes to /forgot-password?expired=1

import { expect, test } from "vitest";
import { get, loginAsTestUser, postJson } from "./helpers";

test("U5: an unknown email gets 200, so nobody can see which emails have accounts", async () => {
  const res = await postJson("/api/auth/forgot-password", { email: `test-nobody-${Date.now()}@example.com` });
  expect(res.status).toBe(200);
  expect((await res.json()).message).toContain("If the email has an account");
});

test("U5: a bad email gets 400", async () => {
  const res = await postJson("/api/auth/forgot-password", { email: "not-an-email" });
  expect(res.status).toBe(400);
});

test("U5: a new password without a login gets 401", async () => {
  const res = await postJson("/api/auth/update-password", { password: "a-new-password-123" });
  expect(res.status).toBe(401);
});

test("U5: a new password shorter than 8 characters gets 400", async () => {
  const cookie = await loginAsTestUser();
  const res = await postJson("/api/auth/update-password", { password: "short" }, cookie);
  expect(res.status).toBe(400);
});

test("U5: /reset-password without a login says the link has expired", async () => {
  const res = await get("/reset-password");
  expect(res.status).toBe(200);
  expect(await res.text()).toContain("The link has expired");
});

test("U5: /auth/confirm with a bad link goes to /forgot-password?expired=1", async () => {
  const res = await get("/auth/confirm?token_hash=wrong&type=recovery");
  expect([303, 307]).toContain(res.status);
  expect(res.headers.get("location")).toContain("/forgot-password?expired=1");
});

test("U5: the login page has a 'Forgot password?' link", async () => {
  const html = await (await get("/login")).text();
  expect(html).toContain('href="/forgot-password"');
  expect(html).toContain("Forgot password?");
});
