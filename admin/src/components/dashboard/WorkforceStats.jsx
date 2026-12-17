import React from 'react';
import { Users, Calendar, Briefcase, Wallet } from 'lucide-react';
import StatCard from '../common/StatCard';
import useAdminStore from '../../store';
import { formatCompactCurrency, formatCompactNumber } from '../../utils/formatters/formatCurrency';

export const WorkforceStats = () => {
  const employees = useAdminStore((state) => state.employees) || [];
  const leaveRequests = useAdminStore((state) => state.leaveRequests) || [];
  const jobs = useAdminStore((state) => state.jobs) || [];
  const payrollRuns = useAdminStore((state) => state.payrollRuns) || [];

  const employeeCount = employees.length;
  const pendingLeaves = leaveRequests.filter(
    (l) => String(l.status || '').toUpperCase() === 'PENDING'
  ).length;
  const openVacancies = jobs.filter((j) => {
    const status = String(j.status || '').toUpperCase();
    return status === 'OPEN' || status === 'ACTIVE';
  }).length;
  const processedRun = payrollRuns.reduce((latest, run) => {
    if (!['FORWARDED_TO_FINANCE', 'PROCESSED', 'PAID'].includes(run.status)) return latest;
    return !latest || run.month > latest.month ? run : latest;
  }, null);
  const totalPayroll = processedRun?.totalNet ?? processedRun?.rows?.reduce(
    (sum, row) => sum + Number(row.net ?? row.netSalary ?? 0), 0);

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5" aria-label="Workforce statistics">
      <StatCard
        label="Total Employees"
        value={formatCompactNumber(employeeCount)}
        icon={Users}
        tone="green"
        detail="Across all departments"
      />
      <StatCard
        label="Pending Leave Approvals"
        value={formatCompactNumber(pendingLeaves)}
        icon={Calendar}
        tone="amber"
        detail={pendingLeaves === 0 ? "All requests reviewed" : `${pendingLeaves} awaiting review`}
      />
      <StatCard
        label="Active Job Postings"
        value={formatCompactNumber(openVacancies)}
        icon={Briefcase}
        tone="blue"
        detail="Open opportunities"
      />
      <StatCard
        label="Processed Net Payroll"
        value={totalPayroll == null ? '—' : formatCompactCurrency(totalPayroll)}
        icon={Wallet}
        tone="green"
        detail={processedRun ? processedRun.month : 'No processed payroll runs'}
      />
    </section>
  );
};

export default WorkforceStats;
