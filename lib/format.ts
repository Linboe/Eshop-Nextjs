// 4900 -> "4 900 kr"
export function formatPrice(amount: number) {
  return String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " kr";
}

export function formatDate(date: Date) {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// Only allow paths on our own site, so "?next=" cannot send people to another website.
export function safeNext(value: string | undefined, fallback: string) {
  if (value && value.startsWith("/") && !value.startsWith("//")) return value;
  return fallback;
}
