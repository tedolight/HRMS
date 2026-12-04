import React, { useCallback, useEffect, useState } from 'react';
import { Clock3, Search } from 'lucide-react';
import { loadDepartmentAttendance } from '../../services/department/departmentService.js';
import { ATTENDANCE_STATUS_LABELS } from '../../utils/validation/attendanceSchemas.js';
import { formatAttendanceDate } from '../../utils/formatters/attendanceTime.js';
import TeamAttendanceTable from '../../components/department/TeamAttendanceTable.jsx';
import { PageContainer, PageItem } from '../../components/common/PageTransition.jsx';

export default function TeamAttendance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [date, setDate] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await loadDepartmentAttendance();
      setData(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const employees = data?.employees || [];
  const dates = [...new Set((data?.records || []).map((r) => r.date).filter(Boolean))];
  const members = new Map(employees.map((e) => [String(e.id), e]));
  const query = search.trim().toLowerCase();

  const records = (data?.records || []).filter((record) => {
    const member = members.get(String(record.employeeId));
    return (
      (!date || record.date === date) &&
      (!employeeId || String(record.employeeId) === String(employeeId)) &&
      (!status || record.status === status) &&
      (!query ||
        [member?.fullName || '', member?.serialNumber || '', record.employeeId || ''].some((val) =>
          String(val).toLowerCase().includes(query)
        ))
    );
  });

  const totalPages = Math.max(1, Math.ceil(records.length / 10));
  const current = Math.min(page, totalPages);

  return (
    <PageContainer className="space-y-5 max-w-[1240px]">
      <PageItem>
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-xl bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center shrink-0">
            <Clock3 className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#0a4738] tracking-tight">Team Attendance</h1>
            <p className="text-xs text-[#516d63] mt-0.5">
              Review the latest recorded workdays for your department. Times use East Africa Time (UTC+3).
            </p>
          </div>
        </div>
      </PageItem>

      <PageItem>
        <section className="overflow-hidden rounded-xl border border-[#dbebe3] bg-white">
          <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-5 border-b border-[#edf5f1]">
            <label className="block text-[12px] font-semibold text-[#0a4738]">
              Search employee
              <div className="relative mt-2">
                <Search className="w-4 h-4 text-[#7c988e] pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  aria-label="Search attendance employee"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Name or employee ID"
                  className="min-h-10 w-full rounded-lg border border-[#dbebe3] bg-[#f7fbf9] pl-9 pr-3 text-[13px] font-normal text-[#0a4738] focus:bg-white focus:border-[#0d6b52] focus:outline-none"
                />
              </div>
            </label>

            <label className="block text-[12px] font-semibold text-[#0a4738]">
              Work date
              <select
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setPage(1);
                }}
                className="mt-2 min-h-10 w-full rounded-lg border border-[#dbebe3] bg-white px-3 text-[13px] font-normal text-[#0a4738]"
              >
                <option value="">All saved dates</option>
                {dates.map((val) => (
                  <option key={val} value={val}>
                    {formatAttendanceDate(val)}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-[12px] font-semibold text-[#0a4738]">
              Team member
              <select
                value={employeeId}
                onChange={(e) => {
                  setEmployeeId(e.target.value);
                  setPage(1);
                }}
                className="mt-2 min-h-10 w-full rounded-lg border border-[#dbebe3] bg-white px-3 text-[13px] font-normal text-[#0a4738]"
              >
                <option value="">All team members</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.fullName}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-[12px] font-semibold text-[#0a4738]">
              Attendance status
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="mt-2 min-h-10 w-full rounded-lg border border-[#dbebe3] bg-white px-3 text-[13px] font-normal text-[#0a4738]"
              >
                <option value="">All statuses</option>
                {Object.entries(ATTENDANCE_STATUS_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => {
                setSearch('');
                setDate('');
                setEmployeeId('');
                setStatus('');
                setPage(1);
              }}
              className="min-h-10 self-end rounded-lg border border-[#dbebe3] px-3 text-[12px] font-semibold text-[#516d63] hover:bg-[#f4faf7] cursor-pointer"
            >
              Clear filters
            </button>
          </div>

          {loading ? (
            <p className="p-6 text-xs text-[#7c988e]">Loading team attendance…</p>
          ) : (
            <TeamAttendanceTable
              records={records.slice((current - 1) * 10, current * 10)}
              employees={employees}
              timeZone={data?.timeZone}
            />
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-[#edf5f1] text-xs text-[#516d63]">
              <span>
                Page {current} of {totalPages} ({records.length} records)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={current <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1 rounded border border-[#dbebe3] disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={current >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1 rounded border border-[#dbebe3] disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </PageItem>
    </PageContainer>
  );
}
