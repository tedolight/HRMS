import React, { useState } from 'react';
import { toast } from 'sonner';
import {
  FileText,
  Search,
  Clock,
  Shield,
  ArrowRight,
  Eye,
  Info,
} from 'lucide-react';
import Card from '../../components/common/Card';
import Button, { TextButton, IconButton } from '../../components/common/Button';
import PayrollHeading from '../../components/payroll/PayrollHeading';
import PayrollSummaryCards from '../../components/payroll/PayrollSummaryCards';
import PayrollLockNotice from '../../components/payroll/PayrollLockNotice';
import { PayrollTrend, PayrollBreakdown } from '../../components/payroll/PayrollCharts';
import PayrollTable from '../../components/payroll/PayrollTable';
import PayrollStatus from '../../components/payroll/PayrollStatus';
import PayslipModal from '../../components/payroll/PayslipModal';
import {
  summarizePayroll,
  departmentPayroll,
  monthLabel,
} from '../../utils/payrollCalculations';
import { formatCurrency } from '../../utils/formatters/formatCurrency';
import useAdminStore from '../../store';
import { PageContainer, PageItem } from '../../components/common/PageTransition';

export const PayrollOverview = ({ onNavigate }) => {
  const [selectedMonth, setSelectedMonth] = useState('2026-11');
  const [search, setSearch] = useState('');
  const [selectedSlip, setSelectedSlip] = useState(null);
  const [notice, setNotice] = useState('');
  const [generating, setGenerating] = useState(false);
  const [exporting, setExporting] = useState(false);

  const payrollRuns = useAdminStore((state) => state.payrollRuns) || [];
  const generatePayrollRun = useAdminStore((state) => state.generatePayrollRun);

  // Available months: November 2026 down to December 2025
  const months = [
    '2026-11',
    '2026-10',
    '2026-09',
    '2026-08',
    '2026-07',
    '2026-06',
    '2026-05',
    '2026-04',
    '2026-03',
    '2026-02',
    '2026-01',
  ];

  const currentRun = payrollRuns.find((r) => r.month === selectedMonth);
  const totals = summarizePayroll(currentRun);
  const locked = currentRun && currentRun.status !== 'GENERATED';

  const handleGenerate = () => {
    if (locked) {
      toast.error('This payroll month is already locked');
      return;
    }
    setGenerating(true);
    setTimeout(() => {
      generatePayrollRun(selectedMonth);
      setGenerating(false);
      const msg = `Payroll for ${monthLabel(selectedMonth)} generated successfully.`;
      setNotice(msg);
      toast.success(msg);
    }, 400);
  };

  const handleExport = () => {
    if (!currentRun) {
      toast.error('Generate payroll for this month before exporting');
      return;
    }
    setExporting(true);
    setTimeout(() => {
      // Export as CSV trigger
      const headers = ['Employee ID', 'Name', 'Department', 'Gross', 'Income Tax', 'Pension', 'Net'];
      const rows = (currentRun.rows || []).map((r) => [
        r.employeeId,
        `"${r.employeeName}"`,
        `"${r.department}"`,
        r.gross,
        r.incomeTax,
        r.pension,
        r.net,
      ]);
      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `Payroll_${selectedMonth}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setExporting(false);
      const msg = 'Excel/CSV workbook downloaded. Send it to Finance manually.';
      setNotice(msg);
      toast.success(`Exported Payroll_${selectedMonth}.csv`);
    }, 500);
  };

  return (
    <PageContainer className="space-y-[22px] text-[#153a48]">
      {/* Top Heading */}
      <PayrollHeading
        title="Payroll Overview"
        description="Monthly salaries, deductions, and Excel export for Finance."
        month={selectedMonth}
        months={months}
        onMonthChange={(m) => {
          setSelectedMonth(m);
          setNotice('');
        }}
        onGenerate={handleGenerate}
        onExport={handleExport}
        locked={locked}
        generating={generating}
        exporting={exporting}
        hasRun={Boolean(currentRun)}
      />

      {/* Lock Notice if locked */}
      <PayrollLockNotice
        run={currentRun}
        currentMonth="2026-11"
        onMonthChange={(m) => setSelectedMonth(m)}
      />

      {/* Notice Banner */}
      {notice && (
        <div className="p-3.5 bg-[#e8f8f4] border border-[#bce8dd] rounded-[8px] text-xs font-semibold text-[#076c5b] flex items-center justify-between">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="text-[#076c5b] hover:underline cursor-pointer border-0 bg-transparent text-xs"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 4 Stat Cards */}
      <PayrollSummaryCards totals={totals} mode="overview" />

      {/* Two Columns: Trend Chart & Department Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.8fr)_minmax(320px,1fr)] gap-5 items-start">
        <PayrollTrend runs={payrollRuns} month={selectedMonth} />
        <PayrollBreakdown
          items={departmentPayroll(currentRun)}
          total={totals.gross}
        />
      </div>

      {/* Employee Payroll Table Card */}
      <Card className="p-0 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-[20px_22px] border-b border-[#edf4f6]">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#075b53]">
              <FileText size={20} className="text-[#039482]" />
              Employee Payroll
            </h2>
            <p className="text-xs text-[#69909e] mt-1">
              {monthLabel(selectedMonth)} · Gross, deductions, and net salary in ETB.
            </p>
          </div>

          <label className="flex items-center gap-2 min-w-[220px] max-w-[320px] border border-[#e3eef2] rounded-[6px] px-2.5 py-1.5 text-[#658da0] bg-white focus-within:outline-2 focus-within:outline-[#087f6d]">
            <Search size={16} className="text-[#628097] shrink-0" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employee name, ID, or department…"
              className="w-full bg-transparent border-0 outline-none text-xs text-[#092a32]"
            />
          </label>
        </div>

        <PayrollTable
          run={currentRun}
          search={search}
          onPayslip={(row) => setSelectedSlip(row)}
        />
      </Card>

      {/* Two Columns: Recent Payrolls & Deductions Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.8fr)_minmax(320px,1fr)] gap-5 items-start">
        {/* Recent Payrolls */}
        <Card className="p-0 overflow-hidden">
          <div className="flex items-center justify-between p-5 sm:p-[20px_22px] border-b border-[#edf4f6]">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#075b53]">
                <Clock size={20} className="text-[#039482]" />
                Recent Payrolls
              </h2>
              <p className="text-xs text-[#69909e] mt-1">Saved monthly payroll records.</p>
            </div>
            <TextButton
              onClick={() => onNavigate?.('/payroll/reports')}
              className="flex items-center gap-1"
            >
              View all <ArrowRight size={14} />
            </TextButton>
          </div>

          <div className="overflow-x-auto [scrollbar-width:thin]">
            <table className="w-full border-collapse text-left text-xs min-w-[500px]">
              <thead>
                <tr className="bg-[#f6f9fb] text-[#5c768a] text-[10px] uppercase font-bold tracking-[0.6px] border-b border-[#e6eff2]">
                  <th className="p-3 pl-5">Month</th>
                  <th className="p-3">Gross Payroll</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 pr-5 text-right">Report</th>
                </tr>
              </thead>
              <tbody>
                {payrollRuns.slice(0, 5).map((runItem) => {
                  const runSum = summarizePayroll(runItem);
                  return (
                    <tr
                      key={runItem.id}
                      className="border-b border-[#f0f4f6] hover:bg-[#f9fcfb] text-[#466b82]"
                    >
                      <td className="p-3 pl-5 font-medium text-[#092a32]">
                        {monthLabel(runItem.month)}
                      </td>
                      <td className="p-3 font-semibold text-[#092a32]">
                        {formatCurrency(runSum.gross)}
                      </td>
                      <td className="p-3">
                        <PayrollStatus status={runItem.status} />
                      </td>
                      <td className="p-3 pr-5 text-right">
                        <IconButton
                          variant="edit"
                          onClick={() => {
                            setSelectedMonth(runItem.month);
                          }}
                          title={`View ${monthLabel(runItem.month)}`}
                        >
                          <Eye size={16} />
                        </IconButton>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Deductions Summary */}
        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#edf4f6]">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#075b53]">
                <Shield size={20} className="text-[#039482]" />
                Deductions Summary
              </h2>
              <p className="text-xs text-[#69909e] mt-1">
                Employee deductions for {monthLabel(selectedMonth)}.
              </p>
            </div>
          </div>

          <strong className="block text-2xl font-black text-[#153d4d] my-4 tracking-tight">
            {formatCurrency(totals.totalDeductions)}
          </strong>

          <dl className="space-y-3 pt-2 border-t border-[#edf4f6]">
            <div className="flex justify-between items-center text-xs py-1 border-b border-[#f4f7f8]">
              <dt className="text-[#587c8a]">Income tax</dt>
              <dd className="font-semibold text-[#234f60] tabular-nums">
                {formatCurrency(totals.incomeTax)}
              </dd>
            </div>
            <div className="flex justify-between items-center text-xs py-1 border-b border-[#f4f7f8]">
              <dt className="text-[#587c8a]">Pension</dt>
              <dd className="font-semibold text-[#234f60] tabular-nums">
                {formatCurrency(totals.pension)}
              </dd>
            </div>
            <div className="flex justify-between items-center text-xs py-1 border-b border-[#f4f7f8]">
              <dt className="text-[#587c8a]">Other deductions</dt>
              <dd className="font-semibold text-[#234f60] tabular-nums">
                {formatCurrency(totals.otherDeductions)}
              </dd>
            </div>
          </dl>

          <div className="mt-5">
            <TextButton
              onClick={() => onNavigate?.('/payroll/deductions')}
              className="flex items-center gap-1.5"
            >
              Manage Deductions <ArrowRight size={14} />
            </TextButton>
          </div>
        </Card>
      </div>

      {/* Bottom Info Banner */}
      <div className="flex items-start gap-3 p-4 sm:p-[18px_22px] bg-[#e8f8f4] border border-[#d2eee8] rounded-[10px] text-[#517f8c] text-xs leading-[1.7]">
        <Info size={20} className="text-[#079b87] shrink-0 mt-0.5" />
        <p className="m-0">
          Download the Excel workbook and send it to Finance manually. Exporting a file does not change payment or forwarding status.
        </p>
      </div>

      {/* Payslip Modal */}
      {selectedSlip && (
        <PayslipModal
          isOpen={Boolean(selectedSlip)}
          onClose={() => setSelectedSlip(null)}
          payrollItem={selectedSlip}
        />
      )}
    </PageContainer>
  );
};

export default PayrollOverview;
