import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount, currency = 'ETB') {
  if (amount == null || isNaN(amount)) return '0.00 ETB';
  return `${Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ${currency}`;
}

export function formatDateSafe(dateInput, fallback = '—') {
  if (!dateInput) return fallback;
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return String(dateInput);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return String(dateInput);
  }
}

export function truncateText(text, maxLength = 60) {
  if (!text) return '';
  return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text;
}

export function getInitials(name) {
  if (!name) return 'HR';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function calculateAttendanceRate(present = 0, total = 0) {
  if (!total) return 0;
  return Math.round((present / total) * 100);
}

export function belongsToDepartment(employee, department) {
  const name = typeof employee.department === 'string' ? employee.department.trim().toLowerCase() : '';
  return name ? name === department.name?.trim().toLowerCase()
    : employee.departmentId != null && String(employee.departmentId) === String(department.id);
}
