/**
 * Lightweight date/time formatting helpers for UI.
 * Keep behavior SSR/CSR-safe and avoid locale assumptions in tests.
 */

/**
 * Returns a human-readable local date/time string for a given ISO input.
 * If input is falsy or invalid, returns an empty string.
 */
export function toDisplayDateTime(iso?: string): string {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleString();
  } catch {
    return '';
  }
}

/**
 * Returns a compact range string like "start – end" using local date/time.
 * If only one side is present, returns that side.
 */
export function displayDateRange(start?: string, end?: string): string {
  const a = toDisplayDateTime(start);
  const b = toDisplayDateTime(end);
  if (a && b) return `${a} – ${b}`;
  return a || b || '';
}
