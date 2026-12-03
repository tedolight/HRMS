import { format, formatDistanceToNow, isValid, parseISO } from "date-fns";

/**
 * Parse a date value into a valid Date object.
 * @param {string|Date} date - Date string or Date object
 * @returns {Date|null} Parsed date or null if invalid
 */
function parseDateSafe(date) {
  if (!date) return null;
  const parsed = typeof date === "string" ? parseISO(date) : date;
  return isValid(parsed) ? parsed : null;
}

/**
 * Format a date into a human-readable full format.
 * @param {string|Date} date - The date to format
 * @param {string} [pattern="MMMM d, yyyy"] - date-fns format pattern
 * @returns {string} Formatted date string (e.g., "January 15, 2025")
 */
export function formatDate(date, pattern = "MMMM d, yyyy") {
  const parsed = parseDateSafe(date);
  if (!parsed) return "—";
  return format(parsed, pattern);
}

/**
 * Format a date as a relative time string (e.g., "3 hours ago").
 * @param {string|Date} date - The date to format
 * @param {object} [options] - Options for formatDistanceToNow
 * @returns {string} Relative date string
 */
export function formatRelativeDate(date, options = {}) {
  const parsed = parseDateSafe(date);
  if (!parsed) return "—";
  return formatDistanceToNow(parsed, { addSuffix: true, ...options });
}

/**
 * Format a date into a compact short format.
 * @param {string|Date} date - The date to format
 * @param {string} [pattern="MMM d, yyyy"] - date-fns format pattern
 * @returns {string} Short formatted date string (e.g., "Jan 15, 2025")
 */
export function formatDateShort(date, pattern = "MMM d, yyyy") {
  const parsed = parseDateSafe(date);
  if (!parsed) return "—";
  return format(parsed, pattern);
}

