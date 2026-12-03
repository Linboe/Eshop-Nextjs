import { expect, test } from "vitest";
import { checkCard, formatCardNumber, formatExpiry, isValidCardNumber, isValidExpiry } from "../lib/card";

test("O5: a test card number passes the check digit test", () => {
  expect(isValidCardNumber("4242 4242 4242 4242")).toBe(true);
});

test("O5: a wrong card number fails", () => {
  expect(isValidCardNumber("4242 4242 4242 4241")).toBe(false);
  expect(isValidCardNumber("1234")).toBe(false);
});

test("O5: the expiry must be MM/YY and not in the past", () => {
  const now = new Date(2026, 11, 2); // 2 December 2026
  expect(isValidExpiry("12/26", now)).toBe(true);
  expect(isValidExpiry("11/26", now)).toBe(false);
  expect(isValidExpiry("13/30", now)).toBe(false);
  expect(isValidExpiry("1/30", now)).toBe(false);
});

test("O5: the helpers format what the customer types", () => {
  expect(formatCardNumber("4242424242424242")).toBe("4242 4242 4242 4242");
  expect(formatExpiry("1228")).toBe("12/28");
});

test("O5: checkCard lists every problem, and nothing for a good card", () => {
  const bad = checkCard({ number: "1234", name: "", expiry: "", cvc: "1" });
  expect(Object.keys(bad).sort()).toEqual(["cvc", "expiry", "name", "number"]);

  const good = checkCard({ number: "4242 4242 4242 4242", name: "Test", expiry: "12/99", cvc: "123" });
  expect(good).toEqual({});
});
