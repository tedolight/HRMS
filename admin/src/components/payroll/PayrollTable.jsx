import React from 'react';
import { FileText, Wallet } from 'lucide-react';
import Button from '../common/Button';
import PayrollStatus from './PayrollStatus';
import { filterPayrollRows } from '../../utils/payrollCalculations';

const money = (amount) =>
  Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function PayrollTable({ run, search = '', onPayslip }) {
  const rows = filterPayrollRows(run?.rows || [], search);

  return (
    <>
      <div
        className="overflow-x-auto [scrollbar-width:thin] [scrollbar-color:#c5dbd6_#f5f9f9]"
        role="region"
        tabIndex={0}
        aria-label="Employee payroll breakdown"
      >
        <table
          className="w-full border-collapse text-left text-xs min-w-[1050px]"
          id="payroll-employee-table"
        >
          <caption className="sr-only">
            Employee payroll amounts in Ethiopian Birr
          </caption>
          <thead>
            <tr className="bg-[#f1fafc] text-[#325c71] text-[11px] font-[650] border-b border-[#e6eff2]">
              <th scope="col" className="p-4 rounded-l-[5px]">Employee</th>
              <th scope="col" className="p-4">Department</th>
              <th scope="col" className="p-4 text-right">Gross (ETB)</th>
              <th scope="col" className="p-4 text-right">Income Tax</th>
              <th scope="col" className="p-4 text-right">
                {run ? `Pension (${run.policy?.pensionRate || 7}%)` : 'Employee Pension'}
              </th>
              <th scope="col" className="p-4 text-right">Other Deductions</th>
              <th scope="col" className="p-4 text-right">Net Salary</th>
              <th scope="col" className="p-4">Status</th>
              <th scope="col" className="p-4 rounded-r-[5px]">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.employeeId}
                className="hover:bg-[#f9fcfb] transition-colors border-b border-[#f0f4f6] last:border-b-0 text-[#466b82]"
              >
                <td className="p-4 align-middle">
                  <strong className="block text-[#092a32] text-xs font-semibold">
                    {row.employeeName}
                  </strong>
                  <small className="block text-[#829ba8] text-[11px] mt-0.5 font-mono">
                    {row.employeeId}
                  </small>
                </td>
                <td className="p-4 align-middle">{row.department}</td>
                <td className="p-4 align-middle text-right tabular-nums whitespace-nowrap text-[#092a32]">
                  {money(row.gross)}
                </td>
                <td className="p-4 align-middle text-right tabular-nums whitespace-nowrap text-[#d86070]">
                  {money(row.incomeTax)}
                </td>
                <td className="p-4 align-middle text-right tabular-nums whitespace-nowrap text-[#ba8a24]">
                  {money(row.pension)}
                </td>
                <td className="p-4 align-middle text-right tabular-nums whitespace-nowrap">
                  {money(row.otherDeductions)}
                </td>
                <td className="p-4 align-middle text-right tabular-nums whitespace-nowrap text-[#078573] font-bold">
                  {money(row.net)}
                </td>
                <td className="p-4 align-middle">
                  <PayrollStatus status={run?.status || 'GENERATED'} />
                </td>
                <td className="p-4 align-middle">
                  <Button
                    variant="secondary"
                    size="sm"
                    type="button"
                    onClick={() => onPayslip?.(row)}
                    aria-label={`View payslip for ${row.employeeName}`}
                  >
                    <FileText size={14} />
                    Payslip
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!rows.length && (
        <div className="flex flex-col items-center justify-center gap-3 py-9 px-5 text-center text-[#628097]">
          <Wallet size={32} className="text-[#628097]" />
          <h3 className="text-[17px] font-bold text-[#092a32]">
            {run ? 'No matching employees' : 'Payroll has not been generated'}
          </h3>
          <p className="text-xs max-w-[470px] leading-[1.8]">
            {run
              ? 'Try another name, ID, or department.'
              : 'Generate this month’s payroll to see salaries and deductions.'}
          </p>
        </div>
      )}
    </>
  );
}

export { PayrollTable };
