import { useState, useMemo, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Clock,
  Shield,
  Calendar,
  Search,
  Building,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Card from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import Modal, { ModalActions } from '../../components/common/Modal';
import AttendanceStats from '../../components/attendance/AttendanceStats';
import DailyAttendanceTable from '../../components/attendance/DailyAttendanceTable';
import useAdminStore from '../../store';
import { PageContainer } from '../../components/common/PageTransition';

const EMPTY_LIST = [];

function formatEatTime(isoOrStr) {
  if (!isoOrStr) return null;
  const parsed = Date.parse(isoOrStr);
  if (Number.isNaN(parsed)) return String(isoOrStr);
  return new Date(parsed).toLocaleTimeString('en-US', {
    timeZone: 'Africa/Addis_Ababa',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function toEatInputTime(isoOrStr, fallback = '') {
  if (!isoOrStr) return fallback;
  const parsed = Date.parse(isoOrStr);
  if (Number.isNaN(parsed)) return fallback;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Addis_Ababa',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(parsed));
  const hh = parts.find((p) => p.type === 'hour')?.value || '08';
  const mm = parts.find((p) => p.type === 'minute')?.value || '15';
  return `${hh}:${mm}`;
}

export const AttendanceOverview = () => {
  const employees = useAdminStore((state) => state.employees) || EMPTY_LIST;
  const departments = useAdminStore((state) => state.departments) || EMPTY_LIST;
  const attendanceRecords = useAdminStore((state) => state.attendanceRecords) || EMPTY_LIST;
  const hydrateFromBackend = useAdminStore((state) => state.hydrateFromBackend);
  const recordAttendance = useAdminStore((state) => state.recordAttendance);

  const todayIso = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(todayIso);

  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('hod');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [savingEmpId, setSavingEmpId] = useState('');
  const [editingRow, setEditingRow] = useState(null);
  const [editForm, setEditForm] = useState({ status: 'Present', checkIn: '08:15', checkOut: '' });

  useEffect(() => {
    hydrateFromBackend?.();
  }, [hydrateFromBackend]);

  const recentDates = useMemo(() => {
    const dateSet = new Set([todayIso]);
    attendanceRecords.forEach((r) => {
      if (r.date) dateSet.add(r.date);
    });
    return [...dateSet].sort((a, b) => b.localeCompare(a)).slice(0, 5);
  }, [attendanceRecords, todayIso]);

  // Real attendance rows joined with MySQL employees & departments for selectedDate
  const dailyRows = useMemo(() => {
    const deptHeadSet = new Set(departments.filter((d) => d.headId).map((d) => d.name));
    const logByEmp = new Map();
    attendanceRecords
      .filter((r) => r.date === selectedDate)
      .forEach((r) => logByEmp.set(String(r.employeeId), r));

    return employees.map((emp) => {
      const isHead =
        emp.role === 'DEPARTMENT_HEAD' || emp.portalRole === 'Head of Department';
      const hasDepartmentHead = deptHeadSet.has(emp.department);
      const log = logByEmp.get(String(emp.id));
      const displayName = emp.name || `${emp.firstName || ''} ${emp.lastName || ''}`;

      return {
        id: emp.id,
        name: displayName,
        department: emp.department || 'Unassigned',
        isHead,
        hasDepartmentHead,
        rawCheckIn: log?.checkIn || null,
        rawCheckOut: log?.checkOut || null,
        checkIn: formatEatTime(log?.checkIn),
        checkOut: formatEatTime(log?.checkOut),
        attendanceStatus: log?.displayStatus || 'No data',
        lateMinutes: Number(log?.lateMinutes || 0),
        checkInIp: log?.checkInIp || null,
        checkOutIp: log?.checkOutIp || null,
        checkInVerification:
          log?.checkInVerification === 'VERIFIED'
            ? 'Verified'
            : log?.checkInVerification === 'UNAVAILABLE'
              ? 'Unavailable'
              : log?.checkInVerification || (log?.checkIn ? 'Verified' : 'Unavailable'),
        checkOutVerification:
          log?.checkOutVerification === 'VERIFIED'
            ? 'Verified'
            : log?.checkOutVerification === 'UNAVAILABLE'
              ? 'Unavailable'
              : log?.checkOutVerification || (log?.checkOut ? 'Verified' : 'Unavailable'),
      };
    });
  }, [employees, departments, attendanceRecords, selectedDate]);

  const handleMarkAttendance = async (row, actionOrStatus) => {
    if (actionOrStatus === 'EDIT') {
      setEditingRow(row);
      setEditForm({
        status: row.attendanceStatus === 'No data' ? 'Present' : row.attendanceStatus,
        checkIn: toEatInputTime(row.rawCheckIn, '08:15'),
        checkOut: toEatInputTime(row.rawCheckOut, ''),
      });
      return;
    }

    setSavingEmpId(String(row.id));
    try {
      const checkInTime =
        actionOrStatus === 'Present'
          ? '08:15'
          : actionOrStatus === 'Late'
            ? '09:00'
            : null;
      await recordAttendance({
        employeeId: row.id,
        date: selectedDate,
        status: actionOrStatus,
        checkIn: checkInTime,
      });
      toast.success(`Marked ${row.name} as ${actionOrStatus} for ${selectedDate}.`);
    } catch (err) {
      toast.error(err?.message || 'Unable to save attendance record.');
    } finally {
      setSavingEmpId('');
    }
  };

  const handleSaveAttendanceModal = async (e) => {
    e.preventDefault();
    if (!editingRow) return;
    setSavingEmpId(String(editingRow.id));
    try {
      await recordAttendance({
        employeeId: editingRow.id,
        date: selectedDate,
        status: editForm.status,
        checkIn: editForm.checkIn || null,
        checkOut: editForm.checkOut || null,
      });
      toast.success(`Saved attendance for ${editingRow.name}.`);
      setEditingRow(null);
    } catch (err) {
      toast.error(err?.message || 'Unable to update attendance.');
    } finally {
      setSavingEmpId('');
    }
  };

  // Overall summary for stat cards
  const summary = useMemo(() => {
    const total = dailyRows.length;
    const present = dailyRows.filter((r) => r.attendanceStatus === 'Present').length;
    const late = dailyRows.filter((r) => r.attendanceStatus === 'Late').length;
    const onLeave = dailyRows.filter((r) => r.attendanceStatus === 'On Leave').length;
    const absent = dailyRows.filter((r) => r.attendanceStatus === 'Absent').length;
    const noData = dailyRows.filter((r) => r.attendanceStatus === 'No data').length;
    const heads = dailyRows.filter((r) => r.isHead).length;
    const headsCheckedIn = dailyRows.filter((r) => r.isHead && r.checkIn).length;

    return {
      total,
      Present: present,
      Late: late,
      'On Leave': onLeave,
      Absent: absent,
      'No data': noData,
      heads,
      headsCheckedIn,
    };
  }, [dailyRows]);

  // Department Summaries for Department Monitoring
  const departmentSummaries = useMemo(() => {
    const names = new Set();
    departments.forEach((d) => d.name && names.add(d.name));
    dailyRows.forEach((r) => r.department && names.add(r.department));

    return [...names].sort().map((name) => {
      const deptRows = dailyRows.filter((r) => r.department === name);
      const total = deptRows.length;
      const checkedIn = deptRows.filter((r) => !!r.checkIn).length;
      const present = deptRows.filter((r) => r.attendanceStatus === 'Present').length;
      const late = deptRows.filter((r) => r.attendanceStatus === 'Late').length;
      const onLeave = deptRows.filter((r) => r.attendanceStatus === 'On Leave').length;
      const absent = deptRows.filter((r) => r.attendanceStatus === 'Absent').length;
      const noData = deptRows.filter((r) => r.attendanceStatus === 'No data').length;
      const heads = deptRows.filter((r) => r.isHead).length;
      const headsCheckedIn = deptRows.filter((r) => r.isHead && !!r.checkIn).length;

      return {
        name,
        total,
        checkedIn,
        Present: present,
        Late: late,
        'On Leave': onLeave,
        Absent: absent,
        'No data': noData,
        heads,
        headsCheckedIn,
      };
    });
  }, [departments, dailyRows]);

  const formattedSelectedDate = useMemo(() => {
    try {
      const parts = selectedDate.split('-');
      if (parts.length === 3) {
        const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      }
      return selectedDate;
    } catch {
      return selectedDate;
    }
  }, [selectedDate]);

  // Filtered rows
  const filteredRows = useMemo(() => {
    const q = search.toLowerCase().trim();
    return dailyRows.filter((r) => {
      const matchesSearch =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        (r.checkInIp && r.checkInIp.includes(q));

      const matchesDept = !departmentFilter || r.department === departmentFilter;
      const matchesStatus = !statusFilter || r.attendanceStatus === statusFilter;
      const matchesRole =
        !roleFilter ||
        (roleFilter === 'hod' && r.isHead) ||
        (roleFilter === 'employee' && !r.isHead);

      return matchesSearch && matchesDept && matchesStatus && matchesRole;
    });
  }, [dailyRows, search, departmentFilter, statusFilter, roleFilter]);

  // Pagination
  const totalItems = filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const visibleRows = filteredRows.slice((activePage - 1) * pageSize, activePage * pageSize);
  const startItem = totalItems ? (activePage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(activePage * pageSize, totalItems);

  const clearFilters = () => {
    setSearch('');
    setDepartmentFilter('');
    setStatusFilter('');
    setRoleFilter('');
    setCurrentPage(1);
  };

  const hasActiveFilters = !!(search || departmentFilter || statusFilter || roleFilter);

  return (
    <PageContainer className="space-y-6 pb-12 min-w-0">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-full bg-[#d8f8ee] text-[#05695c] flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#092a32] tracking-tight">
              Attendance Overview
            </h1>
            <p className="text-xs text-[#628097] mt-0.5">
              Monitor employees and Heads of Departments across Hadiya Science.
            </p>
          </div>
        </div>

        <div>
          <span className="bg-[#e0f5ef] text-[#05695c] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" />
            <span>HR Manager view</span>
          </span>
        </div>
      </div>

      {/* Date Bar Card */}
      <Card className="p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3 flex-wrap">
          <label className="flex items-center gap-2 font-semibold text-[#092a32]">
            <Calendar className="w-4 h-4 text-[#087f6d]" />
            <span>Attendance date</span>
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="h-9 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          />
          <span className="text-[#628097] text-[11px]">
            All times in East Africa Time (UTC+3)
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[#628097] text-[11px] font-medium">Recent dates:</span>
          {recentDates.map((dateStr) => {
            const isSelected = selectedDate === dateStr;
            const label = new Date(`${dateStr}T00:00:00Z`).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              timeZone: 'UTC',
            });
            return (
              <button
                key={dateStr}
                type="button"
                onClick={() => setSelectedDate(dateStr)}
                className={`px-2.5 py-1 rounded text-xs transition-colors ${
                  isSelected
                    ? 'bg-[#e0f5ef] text-[#05695c] font-bold'
                    : 'text-[#087f6d] hover:bg-[#f2f9f7]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Organization Summary Heading */}
      <div>
        <h2 className="text-base font-bold text-[#092a32] flex items-center gap-2">
          <span>Organization Summary</span>
        </h2>
        <p className="text-xs text-[#628097] mt-0.5">
          {new Date(selectedDate).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })}{' '}
          · All departments · Table filters do not change these totals
        </p>
      </div>

      {/* 6 Stat Cards */}
      <AttendanceStats summary={summary} />

      {/* Department Heads summary bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-[#edf7f4] border border-[#d8eae7] rounded-lg text-xs text-[#315d55]">
        <div className="flex items-center gap-4 flex-wrap">
          <span className="flex items-center gap-2 font-bold">
            <Building className="w-4 h-4 text-[#087f6d]" />
            <span>Department Heads</span>
          </span>
          <span>
            <b>{summary.heads}</b> total
          </span>
          <span>
            <b>{summary.headsCheckedIn}</b> with a check-in
          </span>
          <span>
            <b>{summary.heads - summary.headsCheckedIn}</b> without a check-in
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            clearFilters();
            setRoleFilter('hod');
          }}
          className="text-xs font-semibold text-[#087f6d] hover:underline"
        >
          View HODs
        </button>
      </div>

      {/* Main Table Card */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#092a32] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#087f6d]" />
              <span>Daily Attendance Records</span>
            </h2>
            <p className="text-xs text-[#628097] mt-0.5">
              Times use East Africa Time · One record per employee per day
            </p>
          </div>
          <span className="text-xs text-[#628097] font-medium">
            {filteredRows.length} of {dailyRows.length} daily records
          </span>
        </div>

        {/* Filters Toolbar */}
        <div className="flex flex-wrap items-center gap-3 mb-4 text-xs">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#658da0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search employee name, ID, or IP…"
              className="w-full h-10 pl-9 pr-3 text-xs border border-[#d6e4e8] rounded-lg text-[#092a32] placeholder-[#628097] bg-white focus:outline-none focus:border-[#087f6d]"
            />
          </div>

          {/* Department Filter */}
          <select
            value={departmentFilter}
            onChange={(e) => {
              setDepartmentFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          >
            <option value="">All Daily Statuses</option>
            <option value="Present">Present</option>
            <option value="Late">Late</option>
            <option value="Absent">Absent</option>
            <option value="On Leave">On Leave</option>
            <option value="No data">No data</option>
          </select>

          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          >
            <option value="">All Staff Roles</option>
            <option value="employee">Employees only</option>
            <option value="hod">Department Heads only</option>
          </select>

          {hasActiveFilters && (
            <Button variant="secondary" onClick={clearFilters} className="text-xs h-10">
              Clear filters
            </Button>
          )}
        </div>

        {/* Table */}
        <DailyAttendanceTable
          rows={visibleRows}
          onMarkAttendance={handleMarkAttendance}
          savingEmployeeId={savingEmpId}
        />

        {/* Pagination Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#edf3f6] mt-4 text-xs text-[#628097]">
          <span>
            Showing {startItem}–{endItem} of {totalItems} employees
          </span>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span>Rows</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="h-8 px-2 border border-[#d6e4e8] rounded text-xs bg-white text-[#092a32] focus:outline-none"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={activePage <= 1}
                className="w-8 h-8 flex items-center justify-center border border-[#d6e4e8] rounded text-[#628097] hover:bg-[#f6f9fb] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2.5 font-bold text-[#092a32]">{activePage}</span>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={activePage >= totalPages}
                className="w-8 h-8 flex items-center justify-center border border-[#d6e4e8] rounded text-[#628097] hover:bg-[#f6f9fb] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Department Monitoring */}
      <Card className="p-5 mt-6 mb-5" aria-label="Department attendance monitoring">
        <div className="flex justify-between items-start gap-3 mb-5">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-[#092a32]">
              <Building className="w-[18px] h-[18px] text-[#087f6d]" /> Department Monitoring
            </h2>
            <p className="text-xs text-[#628097] mt-1.5 leading-[1.5]">
              {formattedSelectedDate} · Select a department to filter the daily table
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {departmentSummaries.map((item) => {
            const isSelected = departmentFilter === item.name;
            const pct = item.total ? Math.round((item.checkedIn / item.total) * 100) : 0;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => {
                  setDepartmentFilter(isSelected ? '' : item.name);
                  setCurrentPage(1);
                }}
                className={`flex flex-col items-stretch gap-2.5 p-4 rounded-lg text-left transition-all border ${
                  isSelected
                    ? 'border-[#087f6d] bg-[#eff9f5] ring-1 ring-[#087f6d]'
                    : 'border-[#d6e4e8] bg-white hover:border-[#8abdb2] hover:bg-[#f7fbf9]'
                }`}
                aria-pressed={isSelected}
              >
                <strong className="text-xs font-bold text-[#092a32] min-h-[35px] block leading-snug">
                  {item.name}
                </strong>
                <span className="text-[11px] text-[#628097] mt-auto">
                  <b className="text-2xl font-bold text-[#087f6d] mr-1">{item.checkedIn}</b> / {item.total} checked in
                </span>
                <span className="h-[5px] overflow-hidden rounded bg-[#e6efec] w-full block" aria-hidden="true">
                  <span
                    className="block h-full rounded bg-[#13aa83] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </span>
                <span className="text-[10px] text-[#628097] leading-relaxed">
                  {item.Present} present · {item.Late} late · {item.Absent} absent
                </span>
                <span className="text-[10px] text-[#628097] leading-relaxed">
                  {item['On Leave']} on leave · {item['No data']} no data
                </span>
                <span className="text-[10px] pt-2 border-t border-[#edf3f6] text-[#386c60] font-medium">
                  HODs: {item.headsCheckedIn} / {item.heads} checked in
                </span>
              </button>
            );
          })}
        </div>

        {!departmentSummaries.length && (
          <p className="text-xs text-[#628097] mt-4">No departments to display.</p>
        )}
      </Card>

      {/* Attendance Footer */}
      <footer className="flex flex-col sm:flex-row justify-between items-center gap-3 text-[#74909b] py-5 text-[11px]">
        <span>Uses the current roster and MySQL attendance logs. HR Admin manages Department Heads; Department Heads manage their team&apos;s daily attendance.</span>
        <span className="inline-flex items-center gap-1.5 font-medium">Hadiya Science · IT Department</span>
      </footer>

      {editingRow && (
        <Modal
          isOpen={!!editingRow}
          onClose={() => setEditingRow(null)}
          title={`Record Attendance — ${editingRow.name}`}
          size="md"
        >
          <form onSubmit={handleSaveAttendanceModal} className="space-y-4">
            <p className="text-xs text-[#628097]">
              Work Date: <strong className="text-[#092a32]">{selectedDate}</strong> (East Africa Time, UTC+3)
            </p>
            <div>
              <label className="block text-xs font-semibold text-[#092a32] mb-1">Attendance Status</label>
              <select
                value={editForm.status}
                onChange={(e) => setEditForm((p) => ({ ...p, status: e.target.value }))}
                className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32]"
              >
                <option value="Present">Present</option>
                <option value="Late">Late</option>
                <option value="Absent">Absent</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>
            {(editForm.status === 'Present' || editForm.status === 'Late') && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#092a32] mb-1">Check-In (EAT)</label>
                  <input
                    type="time"
                    value={editForm.checkIn}
                    onChange={(e) => setEditForm((p) => ({ ...p, checkIn: e.target.value }))}
                    className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs text-[#092a32]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#092a32] mb-1">Check-Out (EAT)</label>
                  <input
                    type="time"
                    value={editForm.checkOut}
                    onChange={(e) => setEditForm((p) => ({ ...p, checkOut: e.target.value }))}
                    className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs text-[#092a32]"
                  />
                </div>
              </div>
            )}
            <ModalActions>
              <Button variant="secondary" type="button" onClick={() => setEditingRow(null)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={savingEmpId === String(editingRow.id)}>
                Save Attendance
              </Button>
            </ModalActions>
          </form>
        </Modal>
      )}
    </PageContainer>
  );
};

export default AttendanceOverview;
