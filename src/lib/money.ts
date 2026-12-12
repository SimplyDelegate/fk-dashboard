const euro = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const euroExact = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
});

export function formatEuro(cents: number, exact = false): string {
  return (exact ? euroExact : euro).format(cents / 100);
}

/** Cents → editable German input value, e.g. 123450 → "1234,50". */
export function centsToInput(cents: number | null | undefined): string {
  if (cents == null) return "";
  return (cents / 100).toFixed(2).replace(".", ",").replace(/,00$/, "");
}

/**
 * Parses German-formatted euro input ("1.234,50", "1234", "1234.5 €") into cents.
 * Returns null for empty input and NaN for invalid input.
 */
export function parseEuroToCents(input: string): number | null {
  const cleaned = input.replace(/[€\s]/g, "");
  if (cleaned === "") return null;

  let normalized = cleaned;
  if (cleaned.includes(",")) {
    // German format: dots are thousands separators, comma is decimal.
    normalized = cleaned.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(cleaned)) {
    // "1.234" without decimals is a thousands separator.
    normalized = cleaned.replace(/\./g, "");
  }

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return Number.NaN;
  return Math.round(Number(normalized) * 100);
}
