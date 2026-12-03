import React, { useState } from 'react';
import { ArrowLeft, ChevronRight, Download, FileText, Info, Printer, Search, Shield, Users } from 'lucide-react';
import Card from '../common/Card';
import Button, { TextButton } from '../common/Button';
import PayrollSummaryCards from './PayrollSummaryCards';
import PayrollStatus from './PayrollStatus';
import PayrollTable from './PayrollTable';
import {
  monthLabel,
  summarizePayroll,
} from '../../utils/payrollCalculations';
import { formatCurrency } from '../../utils/formatters/formatCurrency';
import { toast } from 'sonner';

export const PayrollReportDetails = ({
  run,
  onBack,
  onPayslip,
}) => {
  const [search, setSearch] = useState('');
  const totals = summarizePayroll(run);

  const lastDay = run?.month
    ? new Date(Number(run.month.slice(0, 4)), Number(run.month.slice(5)), 0).getDate()
    : 30;

  const handlePrint = () => {
    window.print();
  };

  const handleExport = () => {
    toast.success(`Exporting Excel summary for ${monthLabel(run.month)}...`);
  };

  return (
    <div className="grid gap-[22px] text-[#153a48]">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-[#7a9bab] text-xs">
        <TextButton onClick={onBack} className="inline-flex items-center gap-1.5 text-xs text-[#075c53] font-medium hover:underline">
          <ArrowLeft size={14} />
          Payroll Reports
        </TextButton>
        <ChevronRight size={14} className="text-[#a4b8c2]" />
        <span className="text-[#628097]">Report Details</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between gap-5 flex-wrap">
        <div>
          <div className="flex items-center gap-3.5 flex-wrap">
            <h1 className="text-2xl sm:text-[27px] font-bold text-[#075c53] tracking-[-0.6px]">
              {monthLabel(run.month)} Payroll Summary
            </h1>
            <PayrollStatus status={run.status} />
          </div>
          <p className="text-[#658b9c] text-xs mt-1.5 leading-[1.6]">
            Report ID: {run.id} · Amounts in Ethiopian Birr
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button variant="secondary" onClick={handlePrint} className="gap-2">
            <Printer size={16} />
            Print / Save PDF
          </Button>
          <Button onClick={handleExport} className="gap-2">
            <Download size={16} />
            Export Excel
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <PayrollSummaryCards totals={totals} mode="report" />

      {/* Meta Card */}
      <Card as="dl" className="grid grid-cols-2 md:grid-cols-4 m-0 p-[20px_10px] divide-y md:divide-y-0 md:divide-x divide-[#e4eff2] bg-white border-[#dfeef2]">
        <div className="p-3 md:px-5">
          <dt className="text-xs text-[#7b9aa7] mb-2 font-medium">Payroll period</dt>
          <dd className="m-0 font-bold text-xs text-[#092a32]">
            1–{lastDay} {monthLabel(run.month)}
          </dd>
        </div>
        <div className="p-3 md:px-5">
          <dt className="text-xs text-[#7b9aa7] mb-2 font-medium">Department</dt>
          <dd className="m-0 font-bold text-xs text-[#092a32]">All included departments</dd>
        </div>
        <div className="p-3 md:px-5">
          <dt className="text-xs text-[#7b9aa7] mb-2 font-medium">Generated on</dt>
          <dd className="m-0 font-bold text-xs text-[#092a32]">
            {run.generatedAt
              ? new Date(run.generatedAt).toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : 'Not recorded'}
          </dd>
        </div>
        <div className="p-3 md:px-5">
          <dt className="text-xs text-[#7b9aa7] mb-2 font-medium">Prepared by</dt>
          <dd className="m-0 font-bold text-xs text-[#092a32]">{run.preparedBy || 'Besufekad Ermias'}</dd>
        </div>
      </Card>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,_2.6fr)_minmax(280px,_1fr)] gap-[22px] items-start">
        {/* Left: Employee breakdown table */}
        <Card className="overflow-hidden border-[#dfeef2]">
          <div className="p-[20px_22px] border-b border-[#edf4f6] flex justify-between items-start flex-wrap gap-4 min-h-[81px]">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-[#075b53]">
                <Users size={18} className="text-[#039482]" /> Employee Payroll Breakdown
              </h2>
              <p className="text-xs text-[#69909e] mt-1 leading-[1.5]">
                Saved salary and deduction amounts for each employee.
              </p>
            </div>
            <label className="flex items-center gap-2 min-w-[200px] max-w-[280px] w-full border border-[#d6e4e8] rounded-[6px] px-3 h-[38px] text-[#658da0] bg-white">
              <Search size={16} className="text-[#628097]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employees…"
                className="w-full bg-transparent border-0 outline-none text-xs text-[#092a32] placeholder-[#628097]"
              />
            </label>
          </div>

          <PayrollTable
            run={run}
            search={search}
            onPayslip={(emp) => onPayslip?.(emp)}
          />
        </Card>

        {/* Right: Summaries */}
        <aside className="grid gap-[20px] min-w-0">
          <Card className="p-5 border-[#dfeef2]">
            <div className="border-b border-[#edf4f6] pb-3 mb-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#075b53]">
                <FileText size={18} className="text-[#039482]" /> Report Summary
              </h2>
              <p className="text-xs text-[#69909e] mt-0.5">{totals.employees} employees · ETB</p>
            </div>

            <dl className="space-y-3 text-xs">
              <div className="flex justify-between items-center py-1.5 border-b border-[#f0f4f6]">
                <dt className="text-[#587c8a]">Gross salaries</dt>
                <dd className="font-semibold text-[#234f60]">{formatCurrency(totals.gross)}</dd>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-[#f0f4f6]">
                <dt className="text-[#587c8a]">Income tax</dt>
                <dd className="font-semibold text-[#234f60]">{formatCurrency(totals.incomeTax)}</dd>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-[#f0f4f6]">
                <dt className="text-[#587c8a]">Employee pension</dt>
                <dd className="font-semibold text-[#234f60]">{formatCurrency(totals.pension)}</dd>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-[#f0f4f6]">
                <dt className="text-[#587c8a]">Other deductions</dt>
                <dd className="font-semibold text-[#234f60]">{formatCurrency(totals.otherDeductions)}</dd>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-[#f0f4f6]">
                <dt className="text-[#587c8a]">Total deductions</dt>
                <dd className="font-semibold text-[#234f60]">{formatCurrency(totals.totalDeductions)}</dd>
              </div>
              <div className="flex justify-between items-center p-3 rounded-lg bg-[#e2f8f0] text-[#058370] font-bold text-sm">
                <dt>Total net pay</dt>
                <dd className="text-base text-[#058370]">{formatCurrency(totals.net)}</dd>
              </div>
            </dl>
          </Card>

          <Card className="p-5 border-[#dfeef2]">
            <div className="border-b border-[#edf4f6] pb-3 mb-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#075b53]">
                <Shield size={18} className="text-[#039482]" /> Employer Contribution
              </h2>
              <p className="text-xs text-[#69909e] mt-0.5">Pension at {run?.policy?.employerPensionRate || 11}%</p>
            </div>
            <strong className="block text-2xl font-bold text-[#153d4d] my-3">
              {formatCurrency(totals.employerPension)}
            </strong>
            <p className="text-xs text-[#7795a1] leading-relaxed">
              An employer cost, separate from employee net pay.
            </p>
          </Card>
        </aside>
      </div>

      {/* Info notice */}
      <div className="flex items-start gap-3 p-4 bg-[#e8f8f4] border border-[#d2eee8] rounded-xl text-xs text-[#517f8c] leading-relaxed">
        <Info size={18} className="text-[#079b87] shrink-0 mt-0.5" />
        <p>
          {run.status === 'PAID'
            ? 'Finance has recorded this payroll as paid.'
            : 'This report shows the saved payroll. Generation and Excel export do not confirm employee payment.'}{' '}
          Report totals include all employees, regardless of the search filter.
        </p>
      </div>
    </div>
  );
};

export default PayrollReportDetails;
