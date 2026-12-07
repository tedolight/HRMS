import { useCallback, useEffect, useMemo, useState } from 'react';
import { Clock3, Search, CheckCircle2, Clock, AlertCircle, CalendarOff, Edit3, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import {
  loadDepartmentAttendance,
  recordDepartmentAttendance,
} from '../../services/department/departmentService.js';
import { ATTENDANCE_STATUS_LABELS } from '../../utils/validation/attendanceSchemas.js';
import { formatAttendanceDate, formatTime } from '../../utils/formatters/attendanceTime.js';
import TeamAttendanceTable from '../../components/department/TeamAttendanceTable.jsx';
import { PageContainer, PageItem } from '../../components/common/PageTransition.jsx';

const STATUS_BADGE = {
  PRESENT: 'bg-[#e5f5ed] text-[#168574]',
  LATE: 'bg-[#fff4df] text-[#a87422]',
  ABSENT: 'bg-[#fcebf0] text-[#b5536c]',
  ON_LEAVE: 'bg-[#eaf1fc] text-[#5278af]',
};

export default function TeamAttendance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [controlDate, setControlDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [savingId, setSavingId] = useState('');
  const [editingMember, setEditingMember] = useState(null);
  const [editForm, setEditForm] = useState({ status: 'PRESENT', checkIn: '08:15', checkOut: '' });

  const [search, setSearch] = useState('');
  const [date, setDate] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const load = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await loadDepartmentAttendance();
      setData(res);
    } catch (err) {
      toast.error(err?.message || 'Unable to load department attendance.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => void load(false), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const employees = useMemo(() => data?.employees || [], [data]);
  const staffMembers = useMemo(
    () => employees.filter((e) => e.role !== 'DEPARTMENT_HEAD'),
    [employees]
  );

  const controlRecordsByEmp = useMemo(() => {
    const map = new Map();
    (data?.records || [])
      .filter((r) => r.date === controlDate)
      .forEach((r) => map.set(String(r.employeeId), r));
    return map;
  }, [data, controlDate]);

  const handleQuickMark = async (member, nextStatus) => {
    setSavingId(String(member.id));
    try {
      const checkInTime =
        nextStatus === 'PRESENT'
          ? data?.schedule?.startTime || '08:15'
          : nextStatus === 'LATE'
            ? '09:00'
            : null;
      await recordDepartmentAttendance({
        employeeId: member.serialNumber || member.id,
        date: controlDate,
        status: nextStatus,
        checkIn: checkInTime,
      });
      toast.success(`Marked ${member.fullName} as ${ATTENDANCE_STATUS_LABELS[nextStatus] || nextStatus} for ${controlDate}.`);
      await load(false);
    } catch (err) {
      toast.error(err?.message || 'Failed to record attendance.');
    } finally {
      setSavingId('');
    }
  };

  const openTimeModal = (member, existingRec) => {
    setEditingMember(member);
    setEditForm({
      status: existingRec?.status || 'PRESENT',
      checkIn: existingRec?.checkIn ? '' : (data?.schedule?.startTime || '08:15'),
      checkOut: '',
    });
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    if (!editingMember) return;
    setSavingId(String(editingMember.id));
    try {
      await recordDepartmentAttendance({
        employeeId: editingMember.serialNumber || editingMember.id,
        date: controlDate,
        status: editForm.status,
        checkIn: editForm.checkIn || null,
        checkOut: editForm.checkOut || null,
      });
      toast.success(`Saved attendance for ${editingMember.fullName}.`);
      setEditingMember(null);
      await load(false);
    } catch (err) {
      toast.error(err?.message || 'Unable to save attendance record.');
    } finally {
      setSavingId('');
    }
  };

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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-xl bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center shrink-0">
              <Clock3 className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-[#0a4738] tracking-tight">
                Team Daily Attendance Control
              </h1>
              <p className="text-xs text-[#516d63] mt-0.5">
                Record and review daily attendance for employees in{' '}
                {data?.department?.name || 'your department'} (East Africa Time, UTC+3).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void load(true)}
            disabled={loading}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#d8e5df] bg-white px-3.5 text-[12px] font-semibold text-[#516d63] hover:bg-[#f4faf7] disabled:opacity-50 cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </PageItem>

      {/* Daily Attendance Control Panel for Department Employees */}
      <PageItem>
        <section className="overflow-hidden rounded-xl border border-[#dbebe3] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 p-5 border-b border-[#edf5f1]">
            <div>
              <h2 className="text-sm font-bold text-[#0a4738]">
                Daily Attendance Control ({formatAttendanceDate(controlDate, { weekday: undefined })})
              </h2>
              <p className="text-[11px] text-[#7c988e] mt-0.5">
                Mark Present, Late, Absent, or On Leave for department staff. (Head attendance is managed by HR Admin.)
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-[#0a4738]">
              <span>Work Date:</span>
              <input
                type="date"
                value={controlDate}
                onChange={(e) => setControlDate(e.target.value)}
                className="min-h-9 rounded-lg border border-[#dbebe3] bg-white px-3 text-xs text-[#0a4738]"
              />
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[#f7fafb] text-[10px] font-bold uppercase tracking-wider text-[#516d63] border-b border-[#edf5f1]">
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">Status ({controlDate})</th>
                  <th className="py-3 px-4">Check-In</th>
                  <th className="py-3 px-4">Check-Out</th>
                  <th className="py-3 px-4 text-right">Daily Control Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf5f1]">
                {staffMembers.map((member) => {
                  const rec = controlRecordsByEmp.get(String(member.id));
                  const busy = savingId === String(member.id);
                  return (
                    <tr key={member.id} className="hover:bg-[#fbfdfc]">
                      <td className="py-3 px-4">
                        <strong className="block font-bold text-[#0a4738]">{member.fullName}</strong>
                        <span className="font-mono text-[10px] text-[#7c988e]">
                          {member.serialNumber} · {member.grade || 'Staff'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {rec ? (
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              STATUS_BADGE[rec.status] || STATUS_BADGE.PRESENT
                            }`}
                          >
                            {ATTENDANCE_STATUS_LABELS[rec.status] || rec.status}
                          </span>
                        ) : (
                          <span className="inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#f0f4f6] text-[#628097]">
                            Not Marked
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-[#516d63]">
                        {rec?.checkIn ? formatTime(rec.checkIn, data?.timeZone) : '—'}
                      </td>
                      <td className="py-3 px-4 text-[#516d63]">
                        {rec?.checkOut ? formatTime(rec.checkOut, data?.timeZone) : '—'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleQuickMark(member, 'PRESENT')}
                            className="inline-flex items-center gap-1 rounded-md bg-[#e5f5ed] px-2 py-1 text-[10.5px] font-semibold text-[#0d6b52] hover:bg-[#d1eee0] disabled:opacity-50 cursor-pointer"
                          >
                            <CheckCircle2 size={12} />
                            <span>Present</span>
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleQuickMark(member, 'LATE')}
                            className="inline-flex items-center gap-1 rounded-md bg-[#fff4df] px-2 py-1 text-[10.5px] font-semibold text-[#916008] hover:bg-[#fde8c3] disabled:opacity-50 cursor-pointer"
                          >
                            <Clock size={12} />
                            <span>Late</span>
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleQuickMark(member, 'ABSENT')}
                            className="inline-flex items-center gap-1 rounded-md bg-[#fcebf0] px-2 py-1 text-[10.5px] font-semibold text-[#b4213e] hover:bg-[#f9d7e1] disabled:opacity-50 cursor-pointer"
                          >
                            <AlertCircle size={12} />
                            <span>Absent</span>
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleQuickMark(member, 'ON_LEAVE')}
                            className="inline-flex items-center gap-1 rounded-md bg-[#eaf1fc] px-2 py-1 text-[10.5px] font-semibold text-[#42699c] hover:bg-[#d8e6fa] disabled:opacity-50 cursor-pointer"
                          >
                            <CalendarOff size={12} />
                            <span>On Leave</span>
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => openTimeModal(member, rec)}
                            className="inline-flex items-center gap-1 rounded-md border border-[#dbebe3] bg-white px-2 py-1 text-[10.5px] font-semibold text-[#516d63] hover:bg-[#f4faf7] disabled:opacity-50 cursor-pointer"
                            title="Set exact check-in/out times"
                          >
                            <Edit3 size={12} />
                            <span>Time</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!loading && staffMembers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-[#7c988e]">
                      No employees assigned to your department yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </PageItem>

      <PageItem>
        <section className="overflow-hidden rounded-xl border border-[#dbebe3] bg-white">
          <div className="px-5 pt-5 pb-2 border-b border-[#edf5f1]">
            <h2 className="text-sm font-bold text-[#0a4738]">Saved Attendance History</h2>
          </div>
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

      {editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleSaveModal}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-[#dbebe3] space-y-4"
          >
            <h2 className="text-base font-bold text-[#0a4738]">
              Edit Daily Attendance — {editingMember.fullName}
            </h2>
            <p className="text-xs text-[#516d63]">
              Work Date: <strong>{controlDate}</strong> (East Africa Time)
            </p>
            <div>
              <label className="block text-xs font-semibold text-[#0a4738] mb-1">Status</label>
              <select
                value={editForm.status}
                onChange={(e) => setEditForm((p) => ({ ...p, status: e.target.value }))}
                className="w-full h-10 px-3 rounded-lg border border-[#dbebe3] text-xs bg-white text-[#0a4738]"
              >
                <option value="PRESENT">Present</option>
                <option value="LATE">Late</option>
                <option value="ABSENT">Absent</option>
                <option value="ON_LEAVE">On Leave</option>
              </select>
            </div>
            {(editForm.status === 'PRESENT' || editForm.status === 'LATE') && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0a4738] mb-1">
                    Check-In Time (EAT)
                  </label>
                  <input
                    type="time"
                    value={editForm.checkIn}
                    onChange={(e) => setEditForm((p) => ({ ...p, checkIn: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-[#dbebe3] text-xs text-[#0a4738]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0a4738] mb-1">
                    Check-Out Time (EAT)
                  </label>
                  <input
                    type="time"
                    value={editForm.checkOut}
                    onChange={(e) => setEditForm((p) => ({ ...p, checkOut: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-[#dbebe3] text-xs text-[#0a4738]"
                  />
                </div>
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="px-4 py-2 rounded-lg border border-[#dbebe3] text-xs font-semibold text-[#516d63] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingId === String(editingMember.id)}
                className="px-4 py-2 rounded-lg bg-[#0d6b52] hover:bg-[#0a5742] text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                Save Attendance
              </button>
            </div>
          </form>
        </div>
      )}
    </PageContainer>
  );
}
