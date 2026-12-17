import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Clock3,
  CheckCircle2,
  AlertCircle,
  Building2,
  CalendarDays,
  RefreshCw,
  ArrowUpRight,
  ArrowRight,
} from 'lucide-react';
import { useEmployeeStore } from '../../store/index.js';
import { loadDepartmentAttendance } from '../../services/department/departmentService.js';
import DepartmentStatCard from '../../components/department/DepartmentStatCard.jsx';
import DepartmentAttendanceTrend from '../../components/department/DepartmentAttendanceTrend.jsx';
import { formatAttendanceDate, formatTime } from '../../utils/formatters/attendanceTime.js';
import { ATTENDANCE_STATUS_LABELS } from '../../utils/validation/attendanceSchemas.js';
import { PageContainer, PageItem } from '../../components/common/PageTransition.jsx';

const STATUS_COLORS = {
  PRESENT: 'bg-[#e5f5ed] text-[#168574]',
  LATE: 'bg-[#fff4df] text-[#a87422]',
  ABSENT: 'bg-[#fcebf0] text-[#b5536c]',
  ON_LEAVE: 'bg-[#eaf1fc] text-[#5278af]',
};

const initials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || 'HD';

export default function DepartmentDashboard() {
  const user = useEmployeeStore((state) => state.user);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshVersion, setRefreshVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    loadDepartmentAttendance(controller.signal).then((res) => {
      if (controller.signal.aborted) return;
      setData(res);
      setError('');
    }).catch((err) => {
      if (!controller.signal.aborted) setError(err.message || 'Unable to load department dashboard.');
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [refreshVersion]);

  const employees = data?.employees || [];
  const records = data?.records || [];
  const latestDate = records[0]?.date;
  const latest = latestDate ? records.filter((r) => r.date === latestDate) : [];
  const members = new Map(employees.map((e) => [String(e.id), e]));

  const cards = [
    {
      label: 'Team members',
      value: employees.length,
      detail: 'Including your employee record',
      icon: Users,
      tone: 'blue',
    },
    {
      label: 'Present',
      value: latest.filter((r) => r.status === 'PRESENT').length,
      detail: 'On the latest saved workday',
      icon: CheckCircle2,
      tone: 'teal',
    },
    {
      label: 'Late arrivals',
      value: latest.filter((r) => r.status === 'LATE').length,
      detail: 'On the latest saved workday',
      icon: Clock3,
      tone: 'amber',
    },
    {
      label: 'Absent',
      value: latest.filter((r) => r.status === 'ABSENT').length,
      detail: 'Recorded absences only',
      icon: AlertCircle,
      tone: 'rose',
    },
  ];

  const firstName = (user?.fullName || user?.name || 'Head').split(' ')[0];
  const departmentName = error ? null : data?.assignedDepartmentName;

  return (
    <PageContainer className="space-y-5 w-full">
      {/* Hero Header Card */}
      <PageItem>
        <section className="relative overflow-hidden rounded-[18px] border border-[#dce9e3] bg-[radial-gradient(ellipse_at_top_right,_#e4f4eb,_white_65%)] p-6 sm:p-7">
          <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:flex-wrap">
            <div className="w-full min-w-0 flex-1 sm:w-auto">
              <div className="mb-4 flex flex-wrap items-center gap-2.5 text-[11px]">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#e5f4ec] px-3 py-1.5 font-semibold text-[#0d6b52]">
                  <Building2 size={14} />
                  Department overview
                </span>
                <span className="text-[#7c988e]">Team Leader</span>
              </div>
              <h1 className="text-[28px] font-bold leading-tight tracking-[-0.7px] text-[#0a4738] sm:text-[32px]">
                Department Dashboard
              </h1>
              <p className="mt-2 text-[13px] leading-relaxed text-[#516d63]">
                Welcome back, {firstName}. Here is your team’s latest recorded activity.
              </p>
              <dl className="mt-4 inline-flex max-w-full flex-wrap items-baseline gap-x-3 gap-y-1 rounded-xl border border-[#c1e8df] bg-[#e5f4ec] px-3.5 py-2.5">
                <dt className="text-xs font-medium text-[#516d63]">Your department</dt>
                <dd className="text-sm font-bold text-[#0a4738] [overflow-wrap:anywhere]">
                  {departmentName || (loading ? 'Loading…' : error ? 'Unavailable' : 'No department assigned')}
                </dd>
              </dl>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-stretch sm:self-end">
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setRefreshVersion((version) => version + 1);
                }}
                disabled={loading}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#d8e5df] bg-white px-3.5 text-[12px] font-semibold text-[#516d63] hover:bg-[#f4faf7] disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                <span>Refresh</span>
              </button>
              <Link
                to="/team-leader/team-attendance"
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#0d6b52] px-4 text-[12px] font-semibold text-white shadow-[0_3px_8px_rgba(8,127,109,0.16)] hover:bg-[#0a5742]"
              >
                <span>Team Attendance</span>
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#e2ece6] pt-4 text-[11px] text-[#7c988e]">
            <span className="inline-flex items-center gap-2">
              <CalendarDays size={14} className="text-[#0d6b52]" />
              Attendance snapshot:{' '}
              <strong className="font-medium text-[#516d63]">
                {latestDate ? formatAttendanceDate(latestDate) : 'No saved workdays yet'}
              </strong>
            </span>
            <span>Your department only · East Africa Time</span>
          </div>
        </section>
      </PageItem>

      {error && (
        <div className="rounded-xl border border-[#f0d3dc] bg-[#fff0f3] p-4 text-xs text-[#b42344]">
          {error}
        </div>
      )}

      {/* 4 Stat Cards */}
      <PageItem>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => (
            <DepartmentStatCard key={card.label} {...card} />
          ))}
        </div>
      </PageItem>

      {/* Middle 2 Columns: Attendance Trend + Your Team */}
      <PageItem>
        <div className="grid gap-5 xl:grid-cols-[minmax(0,_1.35fr)_minmax(0,_1fr)]">
          <DepartmentAttendanceTrend records={records} />

          <section className="min-w-0 rounded-[14px] border border-[#dbebe3] bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-[16px] font-semibold text-[#0a4738]">
                  <Users size={19} className="text-[#0d6b52]" />
                  <span>Your team</span>
                </h2>
                <p className="mt-1.5 text-[12px] text-[#7c988e]">
                  People assigned to your department
                </p>
              </div>
              <span className="rounded-full bg-[#eef6f3] px-2.5 py-1 text-[11px] font-semibold text-[#0d6b52]">
                {employees.length} members
              </span>
            </div>

            <div className="mt-5 divide-y divide-[#edf2f3]">
              {employees.slice(0, 5).map((employee) => (
                <div key={employee.id} className="flex items-center gap-3 py-3 first:pt-0">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e8f3ee] text-[12px] font-semibold text-[#0d6b52]">
                    {initials(employee.fullName)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <strong className="block truncate text-[12px] font-semibold text-[#0a4738]">
                      {employee.fullName}
                    </strong>
                    <small className="mt-0.5 block truncate text-[11px] text-[#7c988e]">
                      {employee.serialNumber} · {employee.email || 'Email not provided'}
                    </small>
                  </div>
                  <span className="shrink-0 rounded-md bg-[#f3f7f8] px-2 py-1 text-[10px] text-[#516d63]">
                    {String(employee.id) === String(user?.id)
                      ? 'You · Head'
                      : employee.role === 'DEPARTMENT_HEAD'
                        ? 'Head'
                        : 'Employee'}
                  </span>
                </div>
              ))}
              {!employees.length && !loading && (
                <p className="py-6 text-center text-xs text-[#7c988e]">
                  No team members found in this department.
                </p>
              )}
            </div>

            <Link
              to="/team-leader/team"
              className="mt-4 inline-flex items-center gap-2 text-[12px] font-semibold text-[#0d6b52] hover:underline"
            >
              <span>View all team members</span>
              <ArrowRight size={14} />
            </Link>
          </section>
        </div>
      </PageItem>

      {/* Latest Attendance Table */}
      <PageItem>
        <section className="overflow-hidden rounded-[14px] border border-[#dbebe3] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf2f3] px-5 py-5 sm:px-6">
            <div>
              <h2 className="flex items-center gap-2 text-[16px] font-semibold text-[#0a4738]">
                <Clock3 size={19} className="text-[#0d6b52]" />
                <span>Latest attendance</span>
              </h2>
              <p className="mt-1.5 text-[12px] text-[#7c988e]">
                Most recent saved entries from your team
              </p>
            </div>
            <Link
              to="/team-leader/team-attendance"
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0d6b52] hover:underline"
            >
              <span>View all records</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Latest department attendance">
            <table className="w-full min-w-[600px] border-collapse text-left text-[12px]">
              <caption className="sr-only">Latest saved attendance for department employees</caption>
              <thead>
                <tr className="bg-[#f7fafb] text-[10px] font-semibold uppercase tracking-wide text-[#7c988e]">
                  <th scope="col" className="px-6 py-3">Employee</th>
                  <th scope="col" className="px-6 py-3">Workday</th>
                  <th scope="col" className="px-6 py-3">Check-in</th>
                  <th scope="col" className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {records.slice(0, 5).map((record) => {
                  const member = members.get(String(record.employeeId));
                  return (
                    <tr key={record.id} className="border-t border-[#edf2f3] hover:bg-[#fbfdfc]">
                      <td className="px-6 py-3.5">
                        <span className="font-semibold text-[#0a4738]">
                          {member?.fullName || record.employeeId}
                        </span>
                        <small className="ml-2 text-[10px] text-[#7c988e]">
                          {member?.serialNumber || record.employeeId}
                        </small>
                      </td>
                      <td className="px-6 py-3.5 text-[#516d63]">
                        {formatAttendanceDate(record.date, { weekday: undefined })}
                      </td>
                      <td className="px-6 py-3.5 text-[#516d63]">
                        {record.checkIn ? formatTime(record.checkIn, data?.timeZone) : '—'}
                      </td>
                      <td className="px-6 py-3.5">
                        <span
                          className={`inline-flex rounded-md px-2 py-1 text-[10px] font-semibold ${
                            STATUS_COLORS[record.status] || STATUS_COLORS.PRESENT
                          }`}
                        >
                          {ATTENDANCE_STATUS_LABELS[record.status] || record.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!records.length && (
              <p className="p-6 text-[13px] text-[#7c988e]">No saved attendance records yet.</p>
            )}
          </div>
        </section>
      </PageItem>

      <p className="px-1 text-[11px] leading-relaxed text-[#7c988e]">
        Official attendance corrections and employee-record changes remain with HR.
      </p>
    </PageContainer>
  );
}
