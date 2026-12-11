import React from 'react';
import { Users, Printer } from 'lucide-react';
import Modal, { ModalActions } from '../common/Modal';
import Button from '../common/Button';
import PayrollStatus from './PayrollStatus';
import { formatCurrency } from '../../utils/formatters/formatCurrency';
import { monthLabel } from '../../utils/payrollCalculations';

export default function PayslipModal({
  isOpen,
  onClose,
  run,
  employee,
  payrollItem,
}) {
  const item = employee || payrollItem;
  if (!item) return null;

  const empName = item.employeeName || item.name;
  const empId = item.employeeId || item.id;
  const gross = Number(item.gross || item.basicSalary || 0);
  const incomeTax = Number(item.incomeTax || 0);
  const pension = Number(item.pension || 0);
  const otherDeductions = Number(item.otherDeductions || (item.deductions ? item.deductions - incomeTax - pension : 0));
  const net = Number(item.net || item.netSalary || 0);
  const employerPension = Number(item.employerPension || Math.round(gross * 0.11));
  const month = run?.month || '2026-11';
  const status = run?.status || item.status || 'GENERATED';

  return (
    <Modal
      isOpen={isOpen}
      title="Employee Payslip"
      subtitle={`${monthLabel(month)} · ${empId}`}
      onClose={onClose}
      size="md"
    >
      <div className="flex items-center gap-3.5 pb-4 border-b border-[#edf4f6] flex-wrap">
        <span className="inline-flex items-center justify-center shrink-0 rounded-full w-[46px] h-[46px] bg-[#d6f7ed] text-[#008675]">
          <Users size={24} />
        </span>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold text-[#092a32]">{empName}</h3>
          <p className="text-xs text-[#6e8c99] mt-0.5">{item.department}</p>
        </div>
        <PayrollStatus status={status} />
      </div>

      <dl className="divide-y divide-[#edf4f6] text-xs my-4">
        <div className="flex justify-between py-2.5">
          <dt className="text-[#587c8a]">Gross salary</dt>
          <dd className="font-semibold text-[#234f60] tabular-nums">
            {formatCurrency(gross)}
          </dd>
        </div>
        <div className="flex justify-between py-2.5">
          <dt className="text-[#587c8a]">Income Tax (ERCA)</dt>
          <dd className="font-semibold text-[#d86070] tabular-nums">
            -{formatCurrency(incomeTax)}
          </dd>
        </div>
        <div className="flex justify-between py-2.5">
          <dt className="text-[#587c8a]">Pension (7%)</dt>
          <dd className="font-semibold text-[#ba8a24] tabular-nums">
            -{formatCurrency(pension)}
          </dd>
        </div>
        {otherDeductions > 0 && (
          <div className="flex justify-between py-2.5">
            <dt className="text-[#587c8a]">Other deductions total</dt>
            <dd className="font-semibold text-[#234f60] tabular-nums">
              -{formatCurrency(otherDeductions)}
            </dd>
          </div>
        )}
        <div className="flex justify-between py-3 bg-[#f8fcfb] px-3 rounded-[8px] font-bold text-sm">
          <dt className="text-[#092a32]">Net pay</dt>
          <dd className="text-[#078573] tabular-nums">
            {formatCurrency(net)}
          </dd>
        </div>
      </dl>

      <p className="text-[11px] text-[#628097]">
        Employer pension: {formatCurrency(employerPension)}. This is separate from employee deductions.
      </p>

      <ModalActions>
        <Button variant="secondary" type="button" onClick={onClose}>
          Close
        </Button>
        <Button type="button" onClick={() => window.print()}>
          <Printer size={16} />
          Print / Save PDF
        </Button>
      </ModalActions>
    </Modal>
  );
}

export { PayslipModal };
