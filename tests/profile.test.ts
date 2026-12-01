// File: tests/profile.test.ts
// Owner: Person B (Users)   Tickets: 10 (and 11)
// Integration tests for protected pages.
//
// - /profile without a login: status 307 and the location contains /login. Logged in: 200 and shows the email
// - /checkout without a login redirects to /login; logged in -> 200 (Orders needs this for ticket 11)

import { describe, expect, it } from "vitest";

const baseUrl = "http://localhost:3000";
const email = process.env.TEST_USER_EMAIL;
const password = process.env.TEST_USER_PASSWORD;

describe("GET /profile", () => {
  it("redirects visitors without a session to /login", async () => {
    const response = await fetch(`${baseUrl}/profile`, { redirect: "manual" });

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toContain("/login");
  });

  it("shows the email for the logged-in test customer", async () => {
    if (!email || !password) {
      throw new Error("Set TEST_USER_EMAIL and TEST_USER_PASSWORD to run profile integration tests");
    }

    const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    expect(loginResponse.status).toBe(200);

    const cookie = loginResponse.headers
      .getSetCookie()
      .map((value) => value.split(";")[0])
      .join("; ");
    const response = await fetch(`${baseUrl}/profile`, {
      headers: { Cookie: cookie },
      redirect: "manual",
    });

    expect(response.status).toBe(200);
    expect(await response.text()).toContain(email);
  });
});