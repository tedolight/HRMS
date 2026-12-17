import React from 'react';
import { Shield } from 'lucide-react';
import Button from '../common/Button';
import { currentPayrollMonth, monthLabel } from '../../utils/payrollCalculations';

export default function PayrollLockNotice({
  run,
  currentMonth = currentPayrollMonth(),
  onMonthChange,
}) {
  if (!run || ['DRAFT', 'GENERATED'].includes(run.status)) return null;

  const reason = run.status === 'PAID' ? 'paid' : 'forwarded to Finance';

  return (
    <div className="flex flex-wrap items-center gap-3 p-4 sm:p-[18px_22px] bg-[#e8f8f4] border border-[#d2eee8] rounded-[10px] text-[#517f8c] text-xs leading-[1.7]">
      <Shield size={20} className="text-[#079b87] shrink-0" />
      <p className="flex-[1_1_250px] m-0" id="payroll-lock-message">
        <strong>{monthLabel(run.month)}</strong> has already been {reason}. This payroll is locked: you cannot regenerate it or change its deductions. Select another month to prepare payroll.
      </p>
      {currentMonth !== run.month && (
        <Button
          variant="secondary"
          size="sm"
          type="button"
          onClick={() => onMonthChange?.(currentMonth)}
        >
          Go to {monthLabel(currentMonth)}
        </Button>
      )}
    </div>
  );
}

export { PayrollLockNotice };
