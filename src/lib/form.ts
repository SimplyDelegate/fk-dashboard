/** Small helpers to read FormData into typed, normalized values. */

export function text(formData: FormData, key: string): string | null {
  const value = formData.get(key);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

export function requiredText(formData: FormData, key: string): string | null {
  return text(formData, key);
}

export function isoDate(formData: FormData, key: string): string | null {
  const value = text(formData, key);
  if (!value) return null;
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

export function checkbox(formData: FormData, key: string): boolean {
  return formData.get(key) === "on";
}

export function uuid(formData: FormData, key: string): string | null {
  const value = text(formData, key);
  if (!value) return null;
  return /^[0-9a-f-]{36}$/i.test(value) ? value : null;
}

export function httpUrl(formData: FormData, key: string): string | null | "invalid" {
  const value = text(formData, key);
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : "invalid";
  } catch {
    return "invalid";
  }
}

/** Time of day from an <input type="time">, normalized to HH:MM. */
export function timeOfDay(formData: FormData, key: string): string | null {
  const value = text(formData, key);
  if (!value) return null;
  const match = /^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/.exec(value);
  return match ? `${match[1]}:${match[2]}` : null;
}
