import React from 'react';
import { Calendar, Wallet, FileText, Plus, Download } from 'lucide-react';
import Button from '../common/Button';
import { monthLabel } from '../../utils/payrollCalculations';

export default function PayrollHeading({
  title = 'Payroll Overview',
  description = 'Monthly salaries, deductions, and Excel export for Finance.',
  icon = 'wallet',
  month,
  months = [],
  onMonthChange,
  onGenerate,
  onExport,
  locked = false,
  generating = false,
  exporting = false,
  hasRun = false,
  exportDisabled = false,
  disabled = false,
  children,
}) {
  let generateText = hasRun ? 'Regenerate Payroll' : '+ Generate Payroll';
  if (locked) generateText = 'Payroll Locked';
  if (generating) generateText = 'Generating…';

  const IconComponent = icon === 'file' ? FileText : Wallet;

  return (
    <div className="flex items-center justify-between gap-5 flex-wrap">
      <div className="flex items-center gap-4">
        <span className="inline-flex items-center justify-center shrink-0 rounded-full w-[62px] h-[62px] bg-[#d6f7ed] text-[#008675]">
          <IconComponent size={28} />
        </span>
        <div>
          <h1 className="text-2xl sm:text-[27px] font-bold text-[#075c53] tracking-[-0.6px]">
            {title}
          </h1>
          <p className="text-[#658b9c] text-xs mt-1 leading-[1.6]">
            {description}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap">
        <label className="flex items-center gap-2 bg-white text-[#075f54] border border-[#d8eaf0] px-3.5 rounded-[9px] shadow-[0_2px_4px_rgba(18,61,69,0.06)] min-h-[40px]">
          <Calendar size={18} className="text-[#075f54]" />
          <span className="sr-only">Payroll month</span>
          <select
            className="border-0 bg-transparent py-2.5 text-inherit font-semibold text-xs max-w-[190px] outline-none cursor-pointer"
            value={month}
            disabled={disabled}
            onChange={(e) => onMonthChange?.(e.target.value)}
          >
            {months.map((m) => (
              <option key={m} value={m}>
                {monthLabel(m)}
              </option>
            ))}
          </select>
        </label>

        {onGenerate && (
          <Button
            variant="secondary"
            type="button"
            disabled={locked || generating}
            onClick={onGenerate}
          >
            <Plus size={16} />
            {generateText}
          </Button>
        )}

        {onExport && (
          <Button
            type="button"
            disabled={!hasRun || exporting || exportDisabled}
            onClick={onExport}
          >
            <Download size={16} />
            {exporting ? 'Preparing Excel…' : 'Export for Finance'}
          </Button>
        )}

        {children}
      </div>
    </div>
  );
}
