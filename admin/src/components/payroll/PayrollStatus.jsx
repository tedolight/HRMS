import React from 'react';

const labels = {
  GENERATED: 'Generated',
  DRAFT: 'Draft',
  FORWARDED_TO_FINANCE: 'Forwarded to Finance',
  PAID: 'Paid',
};

export default function PayrollStatus({ status = 'GENERATED' }) {
  const norm = String(status).toUpperCase();

  const styles = {
    GENERATED: 'bg-[#fff2d1] text-[#8a641c]',
    DRAFT: 'bg-[#fff2d1] text-[#8a641c]',
    FORWARDED_TO_FINANCE: 'bg-[#e1efff] text-[#3268a7]',
    PAID: 'bg-[#c9fae9] text-[#087b67]',
  };

  const currentStyle = styles[norm] || 'bg-[#edf1f3] text-[#6f818d]';

  return (
    <span
      className={`inline-block text-[10px] font-semibold rounded-[30px] px-2.5 py-1 whitespace-nowrap tracking-[0.05px] ${currentStyle}`}
    >
      {labels[norm] || status}
    </span>
  );
}

export { PayrollStatus };
