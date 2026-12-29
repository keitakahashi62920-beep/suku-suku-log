const DECIMAL_PATTERN = /^\d+(\.\d{1,2})?$/;

export function isValidMilkAmount(value: string) {
  return /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 9999;
}

export function isValidMeasurement(value: string) {
  return DECIMAL_PATTERN.test(value) && Number(value) > 0 && Number(value) <= 999.99;
}

export function isValidPassword(value: string) {
  return value.length >= 8 && new TextEncoder().encode(value).length <= 72;
}
