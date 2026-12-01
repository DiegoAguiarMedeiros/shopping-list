export const formatInput = (value: string): string => {
  const digitsOnly = value.replace(/\D/g, "");
  const numeric = Number(digitsOnly || "0");
  const normalized = String(numeric);

  if (normalized.length === 1) {
    return "0.00" + normalized;
  }
  if (normalized.length === 2) {
    return "0.0" + normalized;
  }
  if (normalized.length === 3) {
    return "0." + normalized;
  }
  return (numeric / 1000).toFixed(3);
};

export const sanitizeCurrencyInput = (raw: string): string => {
  const normalized = raw.replace(/,/g, ".").replace(/[^0-9.]/g, "");
  const firstDotIndex = normalized.indexOf(".");
  if (firstDotIndex === -1) return normalized;
  const integerPart = normalized.slice(0, firstDotIndex + 1);
  const decimalPart = normalized
    .slice(firstDotIndex + 1)
    .replace(/\./g, "")
    .slice(0, 2);
  return integerPart + decimalPart;
};

export const parsePositiveAmount = (raw: string): number | null => {
  const sanitized = sanitizeCurrencyInput(raw.trim());
  if (!sanitized || sanitized === ".") return null;
  const parsed = Number(sanitized);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
};

export function formatValue(value: string): string | number {
  const number = parseFloat(value);
  if (!Number.isFinite(number)) return 0;

  if (!value.includes(".")) {
    return number;
  }

  if (number >= 1) {
    return `${number.toFixed(2)} kg`;
  }
  return `${Math.round(number * 1000)} g`;
}

export const formatMoney = (value: number): string => {
  const safe = Number.isFinite(value) ? value : 0;
  return safe.toFixed(2).replace(".", ",");
};
