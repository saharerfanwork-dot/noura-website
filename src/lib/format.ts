const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/**
 * Deterministic Persian number formatter (SSR + Client identical).
 * Avoids `toLocaleString("fa-IR")` ICU differences between Node.js and Chrome
 * that can trigger React hydration mismatches.
 */
export function faNum(value: number): string {
  if (!Number.isFinite(value)) return "۰";
  const neg = value < 0;
  const abs = Math.abs(value);
  const [intPart, decPart] = String(abs).split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, "٬");
  const combined = decPart ? `${grouped}٫${decPart}` : grouped;
  const persian = combined.replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
  return neg ? `−${persian}` : persian;
}
