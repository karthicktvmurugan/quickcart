/**
 * Money is always an integer number of cents. A$5.99 is 599.
 *
 * The free-shipping threshold is an exact boundary comparison at A$60.00, and
 * a binary float cannot represent 0.01 exactly: summing prices such as
 * 19.99 + 20.00 + 20.01 does not reliably equal 60.00, which would charge
 * shipping on a cart the shopper can plainly see totals sixty dollars.
 * Integer cents removes that failure mode entirely.
 */
export type Cents = number;

/** True when `value` is usable as an amount in cents. */
export function isCents(value: number): boolean {
  return Number.isSafeInteger(value);
}

/**
 * Guards a value that is meant to be an amount in cents, throwing rather than
 * letting a fractional or unsafe amount propagate into a price.
 */
export function assertCents(value: number, label: string): Cents {
  if (!isCents(value)) {
    throw new RangeError(`${label} must be an integer number of cents, received ${value}`);
  }
  return value;
}

/**
 * Converts a dollar amount to cents. Intended for authoring fixed values such
 * as seed data, not for arithmetic on shopper-supplied amounts.
 */
export function dollarsToCents(dollars: number): Cents {
  return Math.round(dollars * 100);
}

/**
 * Formats cents for display, always to two decimal places: 6000 -> "A$60.00".
 *
 * Built by hand rather than with Intl.NumberFormat, which renders AUD as
 * "$60.00" under en-AU and can emit non-breaking spaces. The specs fix the
 * displayed form as "A$60.00", so the output needs to be exact and
 * locale-independent.
 */
export function formatAud(cents: Cents): string {
  assertCents(cents, "amount");
  const sign = cents < 0 ? "-" : "";
  const absolute = Math.abs(cents);
  const dollars = Math.trunc(absolute / 100);
  const remainder = absolute % 100;
  return `${sign}A$${dollars}.${String(remainder).padStart(2, "0")}`;
}
