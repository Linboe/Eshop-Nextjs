import { sql } from "../lib/db";

const configured = process.env.BASE_URL;
export const BASE = configured && configured.startsWith("http") ? configured : "http://localhost:3000";

export function postJson(path: string, body: unknown, cookie = "") {
  return fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(cookie ? { Cookie: cookie } : {}) },
    body: JSON.stringify(body),
  });
}

// Logs in as the test customer and returns the cookies, so later requests are logged in.
export async function loginAsTestUser() {
  const res = await postJson("/api/auth/login", {
    email: process.env.TEST_USER_EMAIL,
    password: process.env.TEST_USER_PASSWORD,
  });
  if (res.status !== 200) throw new Error("Could not log in as the test user. Check TEST_USER_EMAIL and TEST_USER_PASSWORD in .env");
  return res.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}

export function get(path: string, cookie = "") {
  return fetch(`${BASE}${path}`, {
    redirect: "manual", // so we can see a redirect instead of following it
    headers: cookie ? { Cookie: cookie } : {},
  });
}

// Reads a few real products from the database, so the tests do not depend on fixed ids.
export async function someProducts() {
  return sql<{ id: number; name: string; price: number; category: string }[]>`
    select id, name, price, category from products order by id limit 3
  `;
}
