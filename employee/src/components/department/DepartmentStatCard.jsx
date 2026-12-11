import React from 'react';

const TONES = {
  teal: 'bg-[#e4f4ed] text-[#087f6d]',
  blue: 'bg-[#eaf1fc] text-[#4d77ba]',
  amber: 'bg-[#fff4df] text-[#b47b21]',
  rose: 'bg-[#fcebf0] text-[#ba5771]',
};

export default function DepartmentStatCard({ label, value, detail, icon: Icon, tone = 'teal' }) {
  return (
    <article className="flex min-w-0 items-start gap-4 rounded-[14px] border border-[#dbebe3] bg-white p-5 shadow-[0_3px_14px_rgba(18,60,53,0.03)]">
      <span
        className={`inline-flex size-11 shrink-0 items-center justify-center rounded-xl ${
          TONES[tone] || TONES.teal
        }`}
      >
        {Icon && <Icon size={21} />}
      </span>
      <div className="min-w-0">
        <p className="text-[12px] font-medium text-[#516d63]">{label}</p>
        <strong className="mt-1 block text-[29px] font-bold leading-tight tracking-[-0.5px] text-[#0a4738]">
          {value}
        </strong>
        <p className="mt-2 text-[11px] leading-relaxed text-[#7c988e]">{detail}</p>
      </div>
    </article>
  );
}
