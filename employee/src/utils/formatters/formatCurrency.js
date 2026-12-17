export const formatCurrency = (amount) => {
  if (amount == null) return 'ETB 0';
  return `ETB ${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};
export default formatCurrency;

