import { expect, test } from "vitest";
import { BASE } from "./helpers";

test("the home page loads", async () => {
  const res = await fetch(`${BASE}/`);
  expect(res.status).toBe(200);
});
