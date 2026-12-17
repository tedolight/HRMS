import React, { useState } from 'react';
import { PageContainer, PageItem } from '../../components/common/PageTransition';
import { Eye, FileText, Search } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import PayrollHeading from '../../components/payroll/PayrollHeading';
import PayrollSummaryCards from '../../components/payroll/PayrollSummaryCards';
import PayrollStatus from '../../components/payroll/PayrollStatus';
import PayrollReportDetails from '../../components/payroll/PayrollReportDetails';
import PayslipModal from '../../components/payroll/PayslipModal';
import {
  monthLabel,
  summarizePayroll,
  currentPayrollMonth,
  payrollMonthOptions,
} from '../../utils/payrollCalculations';
import useAdminStore from '../../store';

export const PayrollReports = () => {
  const currentMonth = currentPayrollMonth();
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [search, setSearch] = useState('');
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [selectedSlip, setSelectedSlip] = useState(null);

  const payrollRuns = useAdminStore((state) => state.payrollRuns) || [];
  const payrollStatus = useAdminStore((state) => state.payrollStatus);

  const selectedRun = payrollRuns.find((run) => run.id === selectedReportId);

  if (selectedRun) {
    return (
      <>
        <PayrollReportDetails
          run={selectedRun}
          onBack={() => setSelectedReportId(null)}
          onPayslip={(employee) => setSelectedSlip(employee)}
        />
        {selectedSlip && (
          <PayslipModal
            employee={selectedSlip}
            run={selectedRun}
            onClose={() => setSelectedSlip(null)}
          />
        )}
      </>
    );
  }

  const runForMonth = payrollRuns.find((item) => item.month === selectedMonth);
  const currentMonthTotals = summarizePayroll(runForMonth);

  const query = search.trim().toLowerCase();
  const filteredReports = payrollRuns.filter((item) =>
    `${monthLabel(item.month)} ${item.id} ${item.status}`
      .toLowerCase()
      .includes(query)
  );

  return (
    <PageContainer className="grid gap-[22px] text-[#153a48]">
      <PayrollHeading
        title="Payroll Reports"
        icon="file"
        description="Review saved payrolls and prepare reports for Finance."
        month={selectedMonth}
        months={payrollMonthOptions(currentMonth, payrollRuns.map((run) => run.month))}
        onMonthChange={setSelectedMonth}
      />
      {payrollStatus !== 'ready' && <p role={payrollStatus === 'loading' ? 'status' : 'alert'}>
        {payrollStatus === 'loading' ? 'Loading payroll reports…' :
          payrollStatus === 'stale' ? 'Payroll reports may be out of date.' : 'Unable to load payroll reports.'}
      </p>}

      <PayrollSummaryCards totals={currentMonthTotals} mode="report" />

      <Card className="overflow-hidden border-[#dfeef2]">
        <div className="p-[20px_22px] border-b border-[#edf4f6] flex justify-between items-start flex-wrap gap-4 min-h-[81px]">
          <div>
            <h2 className="flex items-center gap-2.5 text-lg font-bold text-[#075b53]">
              <FileText className="w-5 h-5 text-[#039482]" /> Monthly Payroll Reports
            </h2>
            <p className="text-xs text-[#69909e] mt-1.5 leading-[1.5]">
              All recorded months. Summary cards show {monthLabel(selectedMonth)}.
            </p>
          </div>

          <label className="flex items-center gap-2 min-w-[220px] max-w-[320px] w-full border border-[#d6e4e8] rounded-[6px] px-3 h-[38px] text-[#658da0] focus-within:ring-2 focus-within:ring-[#087f6d] bg-white">
            <Search size={17} className="shrink-0 text-[#628097]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search month, report ID, or status…"
              className="w-full bg-transparent border-0 outline-none text-xs text-[#092a32] placeholder-[#628097]"
              aria-label="Search payroll reports"
            />
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs min-w-[850px]">
            <thead>
              <tr className="bg-[#f6f9fb] text-[#5c768a] text-[10px] font-semibold tracking-wider border-b border-[#e6eff2]">
                <th className="py-3 px-5">Report / Month</th>
                <th className="py-3 px-4">Employees</th>
                <th className="py-3 px-4">Gross Payroll</th>
                <th className="py-3 px-4">Deductions</th>
                <th className="py-3 px-4">Net Pay</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0f4f6]">
              {filteredReports.map((item) => {
                const totals = summarizePayroll(item);
                return (
                  <tr key={item.id} className="hover:bg-[#f9fcfb] transition-colors">
                    <td className="py-5 px-5">
                      <strong className="block text-sm font-bold text-[#092a32]">
                        {monthLabel(item.month)}
                      </strong>
                      <small className="block text-[#829ba8] mt-1 text-[11px]">
                        {item.id}
                      </small>
                    </td>
                    <td className="py-5 px-4 font-medium text-[#153a48]">
                      {totals.employees}
                    </td>
                    <td className="py-5 px-4 font-medium text-[#153a48]">
                      ETB {totals.gross.toLocaleString('en-US')}
                    </td>
                    <td className="py-5 px-4 font-medium text-[#153a48]">
                      ETB {totals.totalDeductions.toLocaleString('en-US')}
                    </td>
                    <td className="py-5 px-4 font-bold text-[#078573]">
                      ETB {totals.net.toLocaleString('en-US')}
                    </td>
                    <td className="py-5 px-4">
                      <PayrollStatus status={item.status} />
                    </td>
                    <td className="py-5 px-5 text-right">
                      <Button
                        variant="secondary"
                        onClick={() => setSelectedReportId(item.id)}
                        className="h-8 px-3 text-xs gap-1.5"
                      >
                        <Eye size={15} />
                        View Report
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {!filteredReports.length && (
          <div className="flex items-center justify-center flex-col gap-3 p-10 text-center text-[#628097]">
            <FileText size={32} className="text-[#9cb3be]" />
            <h3 className="text-base font-semibold text-[#092a32]">
              {payrollRuns.length ? 'No matching reports' : 'No payroll reports yet'}
            </h3>
            <p className="text-xs text-[#628097] max-w-md">
              {payrollRuns.length
                ? 'Try a different month or report ID.'
                : 'Generate payroll from the Overview to create a report.'}
            </p>
          </div>
        )}

        {!!filteredReports.length && (
          <p className="p-[18px_22px] text-[#7795a1] text-xs leading-[1.7] border-t border-[#edf4f6]">
            {filteredReports.length} reports · Saved payroll amounts are preserved
            independently of current employee salaries.
          </p>
        )}
      </Card>
    </PageContainer>
  );
};

export default PayrollReports;
