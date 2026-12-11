import React from 'react';

export default function ApplicationStatusBadge({ status = 'OPEN' }) {
  const norm = String(status || '').toUpperCase();

  const styles = {
    OPEN: 'text-[#087348] bg-[#ddf8e8]',
    HIRED: 'text-[#087348] bg-[#ddf8e8]',
    CLOSED: 'text-[#556575] bg-[#edf1f5]',
    PENDING: 'text-[#935a05] bg-[#fff4c2]',
    SHORTLISTED: 'text-[#21598c] bg-[#e3efff]',
    REJECTED: 'text-[#b52f3f] bg-[#ffeaee]',
  };

  const currentStyle = styles[norm] || 'text-[#466b82] bg-[#eef3f6]';

  return (
    <span
      className={`inline-block rounded-[20px] px-[11px] py-[3px] text-[10px] font-bold whitespace-nowrap tracking-[0.2px] ${currentStyle}`}
    >
      {norm}
    </span>
  );
}

export { ApplicationStatusBadge };
