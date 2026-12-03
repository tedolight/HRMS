import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind CSS classes with conflict resolution.
 * Combines clsx for conditional classes with tailwind-merge for deduplication.
 * @param  {...any} inputs - Class values (strings, arrays, objects)
 * @returns {string} Merged class string
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Format a number as Ethiopian Birr currency.
 * @param {number} amount - The amount to format
 * @param {string} [currency="ETB"] - Currency code
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount, currency = "ETB") {
  if (amount == null || isNaN(amount)) return "—";

  const formatter = new Intl.NumberFormat("en-ET", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return formatter.format(amount);
}

/**
 * Truncate text to a specified length and append ellipsis.
 * @param {string} text - The text to truncate
 * @param {number} [maxLength=100] - Maximum character length
 * @returns {string} Truncated text
 */
export function truncateText(text, maxLength = 100) {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + "…";
}

/**
 * Extract initials from a full name.
 * @param {string} name - Full name string
 * @param {number} [count=2] - Number of initials to return
 * @returns {string} Uppercase initials
 */
export function getInitials(name, count = 2) {
  if (!name) return "";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, count)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}
