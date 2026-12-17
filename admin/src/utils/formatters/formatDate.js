import { format, parseISO, isValid } from 'date-fns';

export const formatDate = (date, formatStr = 'MMM dd, yyyy') => {
  if (!date) return '-';
  try {
    const parsed = typeof date === 'string' ? parseISO(date) : new Date(date);
    if (!isValid(parsed)) return String(date);
    return format(parsed, formatStr);
  } catch {
    return String(date);
  }
};

export const formatDateTime = (date) => formatDate(date, 'MMM dd, yyyy HH:mm');
export const formatTime = (date) => formatDate(date, 'HH:mm:ss');
export const formatRelativeTime = (date) => {
  if (!date) return '-';
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    const diff = Math.floor((new Date() - d) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return formatDate(date);
  } catch {
    return '-';
  }
};

export default formatDate;
