/**
 * Formats raw keystrokes into HH:MM time mask.
 * - Accepts only digits
 * - Auto-inserts ':' after the second digit
 * - Clamps hours to 00-23 and minutes to 00-59
 * - Returns the masked string (max 5 chars)
 *
 * Usage:
 *   onChangeText={v => setCustomTime(formatTimeInput(v))}
 */
export function formatTimeInput(raw: string): string {
  // Strip everything except digits
  const digits = raw.replace(/\D/g, '').slice(0, 4);

  if (digits.length === 0) return '';

  // Build HH part — clamp hours to 0-23
  const hh = digits.slice(0, 2);
  const hhNum = parseInt(hh, 10);
  const hhClamped = isNaN(hhNum) ? hh : Math.min(hhNum, 23).toString().padStart(hh.length === 2 ? 2 : 1, '');

  if (digits.length <= 2) return hhClamped;

  // Build MM part — clamp minutes to 0-59
  const mm = digits.slice(2, 4);
  const mmNum = parseInt(mm, 10);
  const mmClamped = isNaN(mmNum) ? mm : Math.min(mmNum, 59).toString().padStart(mm.length === 2 ? 2 : 1, '');

  return `${hhClamped.padStart(2, '0')}:${mmClamped}`;
}

/**
 * Returns true if the string is a valid HH:MM time (00:00–23:59).
 */
export function isValidTime(value: string): boolean {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(value);
}
