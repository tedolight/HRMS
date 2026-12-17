import React, { useState, useMemo } from 'react';
import { PageContainer, PageItem } from '../../components/common/PageTransition';
import {
  Timer,
  Shield,
  Search,
  Users,
  Clock,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Card from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import useAdminStore from '../../store';

export const LateArrivals = () => {
  const employees = useAdminStore((state) => state.employees) || [];
  const departments = useAdminStore((state) => state.departments) || [];
  const attendanceRecords = useAdminStore((state) => state.attendanceRecords) || [];
  const attendanceSettings = useAdminStore((state) => state.attendanceSettings) || {};

  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Late arrival records from database
  const lateRecords = useMemo(() => {
    const empMap = new Map(employees.map((e) => [String(e.id), e]));
    return attendanceRecords
      .filter((r) => String(r.status || '').toLowerCase() === 'late' || Number(r.lateMinutes) > 0)
      .map((r, idx) => {
        const emp = empMap.get(String(r.employeeId ?? ''));
        return {
          id: r.id ?? `late-${r.employeeId}-${r.date}-${idx}`,
          employeeId: String(r.employeeId ?? ''),
          name: r.name || r.employeeName || emp?.name || String(r.employeeId ?? ''),
          department: r.department || emp?.department || 'Unassigned',
          date: String(r.date || '').slice(0, 10),
          checkIn: r.checkIn || '—',
          expectedStart: attendanceSettings.startTime || '08:00 AM',
          lateMinutes: Number(r.lateMinutes) || 0,
          checkInIp: r.checkInIp || '—',
          verification: r.checkInVerification || 'Verified',
        };
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [attendanceRecords, employees, attendanceSettings]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return lateRecords.filter((r) => {
      const matchesSearch =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.employeeId.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q);
      const matchesDept = !departmentFilter || r.department === departmentFilter;
      return matchesSearch && matchesDept;
    });
  }, [lateRecords, search, departmentFilter]);

  const totalDelays = filtered.reduce((acc, r) => acc + r.lateMinutes, 0);
  const avgDelay = filtered.length ? Math.round(totalDelays / filtered.length) : 0;
  const maxDelay = filtered.length ? Math.max(...filtered.map((r) => r.lateMinutes)) : 0;
  const affectedEmployees = new Set(filtered.map((r) => r.employeeId)).size;

  // Pagination
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const visibleRows = filtered.slice((activePage - 1) * pageSize, activePage * pageSize);
  const startItem = totalItems ? (activePage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(activePage * pageSize, totalItems);

  return (
    <PageContainer className="space-y-6 pb-12 min-w-0">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-full bg-[#d8f8ee] text-[#05695c] flex items-center justify-center shrink-0">
            <Timer className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#092a32] tracking-tight">
              Late Arrivals
            </h1>
            <p className="text-xs text-[#628097] mt-0.5">
              Review late attendance days for employees and Team Leaders.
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

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 flex flex-col justify-between min-h-[110px]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium text-[#5c768a]">Late Records</span>
            <span className="w-8 h-8 rounded-full bg-[#fef3c7] text-[#b45309] flex items-center justify-center">
              <Timer className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-[#092a32] tracking-tight">{filtered.length}</p>
            <p className="text-[10px] text-[#628097] mt-1">One per employee per day</p>
          </div>
        </Card>

        <Card className="p-4 flex flex-col justify-between min-h-[110px]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium text-[#5c768a]">Employees Affected</span>
            <span className="w-8 h-8 rounded-full bg-[#e0f2fe] text-[#0369a1] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-[#092a32] tracking-tight">{affectedEmployees}</p>
            <p className="text-[10px] text-[#628097] mt-1">Distinct employees and HODs</p>
          </div>
        </Card>

        <Card className="p-4 flex flex-col justify-between min-h-[110px]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium text-[#5c768a]">Average Delay</span>
            <span className="w-8 h-8 rounded-full bg-[#fef3c7] text-[#b45309] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-[#092a32] tracking-tight">{avgDelay} mins</p>
            <p className="text-[10px] text-[#628097] mt-1">Known delays only</p>
          </div>
        </Card>

        <Card className="p-4 flex flex-col justify-between min-h-[110px]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium text-[#5c768a]">Longest Delay</span>
            <span className="w-8 h-8 rounded-full bg-[#fef3c7] text-[#b45309] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-[#092a32] tracking-tight">{maxDelay} mins</p>
            <p className="text-[10px] text-[#628097] mt-1">Known delays only</p>
          </div>
        </Card>
      </div>

      {/* Main Table Card */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#092a32] flex items-center gap-2">
              <Timer className="w-4 h-4 text-[#087f6d]" />
              <span>Late Attendance Records</span>
            </h2>
            <p className="text-xs text-[#628097] mt-0.5">
              Daily late status · One record per employee per day
            </p>
          </div>
          <span className="text-xs text-[#628097] font-medium">
            {filtered.length} late records
          </span>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-4 text-xs">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#658da0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search employee or ID…"
              className="w-full h-10 pl-9 pr-3 text-xs border border-[#d6e4e8] rounded-lg text-[#092a32] placeholder-[#628097] bg-white focus:outline-none focus:border-[#087f6d]"
            />
          </div>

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

          {!!(search || departmentFilter) && (
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setDepartmentFilter('');
                setCurrentPage(1);
              }}
              className="text-xs h-10"
            >
              Clear filters
            </Button>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto border border-[#edf3f6] rounded-lg">
          <table className="w-full text-left text-xs border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-[#f6f9fb] text-[#5c768a] text-[9.5px] uppercase tracking-wider font-bold border-b border-[#e6eff2]">
                <th className="py-3 px-3.5">Employee</th>
                <th className="py-3 px-3.5">Department</th>
                <th className="py-3 px-3.5">Date</th>
                <th className="py-3 px-3.5">Recorded Check-In</th>
                <th className="py-3 px-3.5">Delay</th>
                <th className="py-3 px-3.5">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3f6]">
              {visibleRows.map((r) => (
                <tr key={r.id} className="hover:bg-[#f9fcfb] transition-colors">
                  <td className="py-3.5 px-3.5">
                    <strong className="block text-xs font-bold text-[#092a32]">{r.name}</strong>
                    <span className="font-mono text-[10px] text-[#547082] block mt-0.5 font-semibold">
                      {r.employeeId}
                    </span>
                  </td>
                  <td className="py-3.5 px-3.5 text-[#466b82]">{r.department}</td>
                  <td className="py-3.5 px-3.5 text-[#092a32] font-semibold">{r.date}</td>
                  <td className="py-3.5 px-3.5 font-semibold text-[#092a32]">{r.checkIn}</td>
                  <td className="py-3.5 px-3.5">
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-[#fff2d9] text-[#895b16]">
                      +{r.lateMinutes} mins late
                    </span>
                  </td>
                  <td className="py-3.5 px-3.5">
                    <span className="text-[10px] text-[#08704c] font-semibold">
                      {r.verification}
                    </span>
                  </td>
                </tr>
              ))}
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#628097]">
                    No late arrival records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#edf3f6] mt-4 text-xs text-[#628097]">
          <span>
            Showing {startItem}–{endItem} of {totalItems} late records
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
    </PageContainer>
  );
};

export default LateArrivals;
