/**
 * Validation rules shared by the API and the web app,
 * so both sides reject the same input.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const KZ_PHONE_RE = /^\+7\d{10}$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value);
}

/** Accepts +7XXXXXXXXXX after removing spaces, dashes and brackets. */
export function isValidKzPhone(value: string): boolean {
  return KZ_PHONE_RE.test(normalizePhone(value));
}

export function normalizePhone(value: string): string {
  return value.replace(/[\s()-]/g, '');
}

/**
 * Checks a Kazakhstan BIN/IIN (12 digits) by its control digit.
 * The 12th digit is the weighted sum of the first 11 modulo 11.
 * If the result is 10, a second set of weights is used;
 * if it is 10 again, the number is invalid.
 */
export function isValidTaxId(value: string): boolean {
  if (!/^\d{12}$/.test(value)) {
    return false;
  }
  const digits = [...value].map(Number);
  const firstWeights = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const secondWeights = [3, 4, 5, 6, 7, 8, 9, 10, 11, 1, 2];

  let control = weightedSum(digits, firstWeights) % 11;
  if (control === 10) {
    control = weightedSum(digits, secondWeights) % 11;
    if (control === 10) {
      return false;
    }
  }
  return control === digits[11];
}

/** Builds a valid BIN/IIN from 11 digits, or returns null if impossible. */
export function withControlDigit(first11: string): string | null {
  for (let d = 0; d <= 9; d++) {
    const candidate = `${first11}${d}`;
    if (isValidTaxId(candidate)) {
      return candidate;
    }
  }
  return null;
}

function weightedSum(digits: number[], weights: number[]): number {
  return weights.reduce((sum, w, i) => sum + w * digits[i], 0);
}
