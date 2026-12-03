import React from 'react';

export default function LeaveBalanceCard({ balance, maxBalance = 90 }) {
  if (!balance) {
    return <span className="text-xs text-[#628097]">Balance unavailable</span>;
  }

  const remaining = balance.remaining !== undefined
    ? balance.remaining
    : (balance.accrued || 90) - (balance.used || 0);

  const accrued = balance.accrued || 90;
  const used = balance.used || 0;
  const overCap = remaining > Number(maxBalance);

  return (
    <div className="grid gap-1">
      <strong
        className={`inline-block justify-self-start px-2.5 py-1 rounded-[6px] text-xs font-bold leading-normal ${
          remaining === 0
            ? 'bg-[#ffe3e8] text-[#ad233c]'
            : overCap
            ? 'bg-[#fff0cc] text-[#94590b]'
            : 'bg-[#cef6e3] text-[#05644a]'
        }`}
      >
        {remaining} {remaining === 1 ? 'day' : 'days'} remaining
      </strong>
      <small className="block text-[10px] text-[#628097] leading-tight">
        Entitlement: {accrued} | Used: {used}
      </small>
      <small className="block text-[10px] text-[#8ea4b2] leading-tight">
        2019 E.C. · Renews Sep 12, 2027
      </small>
      {overCap && (
        <small className="block text-[10px] text-[#b52b45] font-normal leading-tight">
          Exceeds the {maxBalance}-day limit
        </small>
      )}
    </div>
  );
}
