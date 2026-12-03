// Helpers for the demo card form. Nothing here is sent to the server or saved anywhere.

// "4242424242424242" -> "4242 4242 4242 4242"
export function formatCardNumber(value: string) {
  return value
    .replace(/\D/g, "")
    .slice(0, 19)
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

// "1228" -> "12/28"
export function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

// The Luhn check: the last digit of a real card number is a check digit.
export function isValidCardNumber(value: string) {
  const digits = value.replace(/\s/g, "");
  if (!/^\d{13,19}$/.test(digits)) return false;

  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let digit = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

// "MM/YY", and not in the past (a card works until the end of its last month)
export function isValidExpiry(value: string, now = new Date()) {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return false;

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;

  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
}

export function isValidCvc(value: string) {
  return /^\d{3,4}$/.test(value);
}

// A rough guess from the first digits, only used for the label on the card picture.
export function cardBrand(value: string) {
  const digits = value.replace(/\s/g, "");
  if (/^4/.test(digits)) return "VISA";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "MASTERCARD";
  if (/^3[47]/.test(digits)) return "AMEX";
  return "";
}

export type CardErrors = { number?: string; name?: string; expiry?: string; cvc?: string };

export function checkCard(card: { number: string; name: string; expiry: string; cvc: string }): CardErrors {
  const errors: CardErrors = {};
  if (!isValidCardNumber(card.number)) errors.number = "Enter a valid card number";
  if (!card.name.trim()) errors.name = "Enter the name on the card";
  if (!isValidExpiry(card.expiry)) errors.expiry = "Enter a valid date (MM/YY)";
  if (!isValidCvc(card.cvc)) errors.cvc = "Enter the 3 or 4 digit code";
  return errors;
}
