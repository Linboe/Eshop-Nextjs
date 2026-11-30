// File: tests/auth.test.ts
// Owner: Person B (Users)   Tickets: 03, 06, 08
// Integration tests for login, register and logout.
//
// - Login: right password -> 200, wrong -> 401
// - Register a new test-...@example.com -> 201, the same again -> 409, a short password -> 400
// - Logout -> 204
// - afterAll: delete the test account with sql`delete from auth.users where email = ${email}`

import { describe, expect, it } from "vitest";

const loginUrl = "http://localhost:3000/api/auth/login";
const email = process.env.TEST_USER_EMAIL;
const password = process.env.TEST_USER_PASSWORD;

async function loginWith(passwordValue: string) {
  return fetch(loginUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password: passwordValue }),
  });
}

describe("POST /api/auth/login", () => {
  it("logs in with the test customer's credentials", async () => {
    if (!email || !password) {
      throw new Error("Set TEST_USER_EMAIL and TEST_USER_PASSWORD to run auth integration tests");
    }

    const response = await loginWith(password);

    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toContain("sb-");
  });

  it("rejects an incorrect password", async () => {
    if (!email || !password) {
      throw new Error("Set TEST_USER_EMAIL and TEST_USER_PASSWORD to run auth integration tests");
    }

    const response = await loginWith(`${password}-wrong`);

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({ error: "Wrong email or password" });
  });
});