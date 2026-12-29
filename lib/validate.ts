const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

export function validDateTime(s: unknown): s is string {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s)) {
    return false;
  }
  const time = new Date(`${s}:00+09:00`);
  if (!Number.isFinite(time.getTime())) {
    return false;
  }
  return new Date(time.getTime() + JST_OFFSET_MS).toISOString().slice(0, 16) === s;
}

export function validId(n: unknown): n is number {
  return typeof n === "number" && Number.isSafeInteger(n) && n > 0 && n <= 4294967295;
}

export function validMilk(n: unknown): n is number {
  return typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 9999;
}

export function validMeasurement(n: unknown): n is number {
  return typeof n === "number"
    && Number.isFinite(n)
    && n > 0
    && n <= 999.99
    && Math.abs(n * 100 - Math.round(n * 100)) < 1e-6;
}

export function validName(value: unknown): value is string {
  return typeof value === "string"
    && value.trim().length > 0
    && value.trim().length <= 100
    && !/[\x00-\x1f\x7f]/.test(value);
}

export function validEmail(value: unknown): value is string {
  return typeof value === "string" && value.trim().length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function validPassword(value: unknown): value is string {
  return typeof value === "string" && value.length >= 8 && new TextEncoder().encode(value).length <= 72;
}

export function validBirthdate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value < "1900-01-01") {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    return false;
  }
  const today = new Date(Date.now() + JST_OFFSET_MS).toISOString().slice(0, 10);
  return value <= today;
}
