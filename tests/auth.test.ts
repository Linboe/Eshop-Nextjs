// File: tests/auth.test.ts
// Owner: Person B (Users)   Tickets: 03, 06, 08
// Integration tests for login, register and logout.
//
// - Login: right password -> 200, wrong -> 401
// - Register a new test-...@example.com -> 201, the same again -> 409, a short password -> 400
// - Logout -> 204
// - afterAll: delete the test account with sql`delete from auth.users where email = ${email}`

import { afterAll, describe, expect, it } from "vitest";
import { sql } from "../lib/db";

const loginUrl = "http://localhost:3000/api/auth/login";
const registerUrl = "http://localhost:3000/api/auth/register";
const logoutUrl = "http://localhost:3000/api/auth/logout";
const email = process.env.TEST_USER_EMAIL;
const password = process.env.TEST_USER_PASSWORD;
const registration = {
  email: `test-${Date.now()}@example.com`,
  password: "test-password-123",
  fullName: "Test Customer",
};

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

describe("POST /api/auth/register", () => {
  it("rejects invalid registration details", async () => {
    const invalidRegistrations = [
      { ...registration, email: "not-an-email" },
      { ...registration, password: "short" },
      { ...registration, fullName: "   " },
    ];

    for (const body of invalidRegistrations) {
      const response = await fetch(registerUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });

      expect(response.status).toBe(400);
    }
  });

  it("creates and logs in a customer, then rejects the duplicate email", async () => {
    const request = () =>
      fetch(registerUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(registration),
      });

    const response = await request();

    expect(response.status).toBe(201);
    expect(response.headers.get("set-cookie")).toContain("sb-");

    const duplicateResponse = await request();
    expect(duplicateResponse.status).toBe(409);
    await expect(duplicateResponse.json()).resolves.toEqual({
      error: "This email is already in use",
    });
  });
});

describe("POST /api/auth/logout", () => {
  it("ends the test customer's session", async () => {
    if (!email || !password) {
      throw new Error("Set TEST_USER_EMAIL and TEST_USER_PASSWORD to run auth integration tests");
    }

    const loginResponse = await loginWith(password);
    expect(loginResponse.status).toBe(200);

    const cookie = loginResponse.headers
      .getSetCookie()
      .map((value) => value.split(";")[0])
      .join("; ");
    const response = await fetch(logoutUrl, {
      method: "POST",
      headers: { Cookie: cookie },
    });

    expect(response.status).toBe(204);
  });
});

afterAll(async () => {
  await sql`delete from auth.users where email = ${registration.email}`;
  await sql.end();
});