export const formatCurrency = (amount, currency = 'ETB') => {
  if (amount === undefined || amount === null || isNaN(amount)) return '0.00 ' + currency;
  const num = Number(amount);
  return `${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
};

export const formatCompactNumber = (value) => {
  if (value === undefined || value === null || isNaN(value)) return '0';
  const num = Number(value);
  const abs = Math.abs(num);
  const units = [
    { threshold: 1e12, suffix: 'T' },
    { threshold: 1e9, suffix: 'B' },
    { threshold: 1e6, suffix: 'M' },
    { threshold: 1e3, suffix: 'K' },
  ];

  for (const { threshold, suffix } of units) {
    if (abs >= threshold) {
      const scaled = (num / threshold).toFixed(2).replace(/\.?0+$/, '');
      return `${scaled}${suffix}`;
    }
  }

  return Number.isInteger(num)
    ? num.toLocaleString('en-US')
    : num.toLocaleString('en-US', { maximumFractionDigits: 2 });
};

export const formatCompactCurrency = (amount, currency = 'ETB') => {
  return `${currency} ${formatCompactNumber(amount)}`;
};

export const parseCurrency = (str) => {
  if (!str) return 0;
  return Number(String(str).replace(/[^0-9.-]+/g, '')) || 0;
};

export default formatCurrency;
