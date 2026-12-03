import React from 'react';

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'green',
  detail,
  className = '',
}) {
  const toneClasses = {
    green: 'text-[#0d6b52] bg-[#e6f7f1]',
    amber: 'text-[#b45309] bg-[#fef3c7]',
    blue: 'text-[#0369a1] bg-[#e0f2fe]',
    lavender: 'text-[#6d28d9] bg-[#ede9fe]',
  };

  const dotClasses = {
    green: 'bg-[#00b887]',
    amber: 'bg-[#f59e0b]',
    blue: 'bg-[#0ea5e9]',
    lavender: 'bg-[#8b5cf6]',
  };

  const isLongText = String(value ?? '').length > 10;

  return (
    <article
      className={`bg-white border border-[#dbebe3] rounded-xl p-[22px_18px_20px] min-h-[135px] shadow-xs hover:shadow-sm hover:border-[#b9ddd1] transition-all duration-200 flex items-start gap-3.5 overflow-hidden min-w-0 ${className}`}
    >
      {Icon && (
        <div
          className={`w-11 h-11 shrink-0 rounded-full inline-flex items-center justify-center mt-0.5 ${toneClasses[tone] || toneClasses.green}`}
        >
          <Icon className="w-5 h-5" />
        </div>
      )}

      <div className="flex-1 min-w-0 overflow-hidden">
        <h4 className="text-[11px] font-medium text-[#516d63] leading-tight mb-2" title={label}>
          {label}
        </h4>
        <p
          className={`font-bold text-[#0a4738] tracking-tight ${
            isLongText
              ? 'text-[15px] sm:text-[16px] leading-snug break-words'
              : 'text-[clamp(22px,1.9vw,28px)] leading-none whitespace-nowrap'
          }`}
          title={typeof value === 'string' || typeof value === 'number' ? String(value) : undefined}
        >
          {value}
        </p>
        {detail && (
          <p className="flex items-center gap-1.5 mt-3 text-[10px] text-[#7c988e] leading-tight">
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClasses[tone] || dotClasses.green}`} />
            <span>{detail}</span>
          </p>
        )}
      </div>
    </article>
  );
}

export default StatCard;
