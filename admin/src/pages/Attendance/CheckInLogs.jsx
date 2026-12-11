import React, { useState, useMemo } from 'react';
import { PageContainer, PageItem } from '../../components/common/PageTransition';
import {
  Clock,
  Shield,
  Search,
  Users,
  CheckCircle,
  Timer,
  ChevronLeft,
  ChevronRight,
  FileText,
} from 'lucide-react';
import Card from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import DailyAttendanceTable from '../../components/attendance/DailyAttendanceTable';
import useAdminStore from '../../store';

export const CheckInLogs = () => {
  const employees = useAdminStore((state) => state.employees) || [];
  const departments = useAdminStore((state) => state.departments) || [];

  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [startDate, setStartDate] = useState('2026-11-01');
  const [endDate, setEndDate] = useState('2026-11-23');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Generate multi-date logs based on employees
  const logs = useMemo(() => {
    const dates = ['2026-11-23', '2026-11-20', '2026-11-19'];
    const list = [];

    dates.forEach((dateStr) => {
      employees.forEach((emp, i) => {
        const isHead =
          emp.portalRole === 'Head of Department' ||
          emp.id === 'HD-IT-001' ||
          emp.id === '2121';

        let status = 'Present';
        let checkIn = '08:14 AM';
        let checkOut = '05:05 PM';
        let lateMinutes = 0;
        let checkInIp = '196.188.12.4';
        let checkOutIp = '196.188.12.4';
        let checkInVerification = 'Verified';
        let checkOutVerification = 'Verified';

        if (i === 1) {
          status = 'Late';
          checkIn = '08:42 AM';
          checkOut = '05:15 PM';
          lateMinutes = 27;
          checkInIp = '196.188.12.8';
          checkOutIp = '196.188.12.8';
        } else if (i === 2) {
          status = 'On Leave';
          checkIn = null;
          checkOut = null;
          checkInIp = null;
          checkOutIp = null;
          checkInVerification = 'Unavailable';
          checkOutVerification = 'Unavailable';
        } else if (i === 4 && dateStr === '2026-11-23') {
          status = 'Present';
          checkIn = '08:00 AM';
          checkOut = null;
          checkInIp = '196.188.12.15';
          checkOutIp = null;
          checkOutVerification = 'Unavailable';
        }

        const displayName = emp.name || `${emp.firstName || ''} ${emp.lastName || ''}`;

        list.push({
          id: `${emp.id}-${dateStr}`,
          employeeId: emp.id,
          name: displayName,
          department: emp.department || 'Software Engineering',
          date: dateStr,
          isHead,
          checkIn,
          checkOut,
          attendanceStatus: status,
          lateMinutes,
          checkInIp,
          checkOutIp,
          checkInVerification,
          checkOutVerification,
        });
      });
    });

    return list;
  }, [employees]);

  // Filter logs
  const filteredLogs = useMemo(() => {
    const q = search.toLowerCase().trim();
    return logs.filter((log) => {
      const inDateRange =
        (!startDate || log.date >= startDate) && (!endDate || log.date <= endDate);
      const matchesSearch =
        !q ||
        log.name.toLowerCase().includes(q) ||
        log.employeeId.toLowerCase().includes(q) ||
        log.department.toLowerCase().includes(q);
      const matchesDept = !departmentFilter || log.department === departmentFilter;
      const matchesStatus = !statusFilter || log.attendanceStatus === statusFilter;

      return inDateRange && matchesSearch && matchesDept && matchesStatus;
    });
  }, [logs, search, departmentFilter, statusFilter, startDate, endDate]);

  const complete = filteredLogs.filter((r) => r.checkOut).length;
  const uniqueEmployees = new Set(filteredLogs.map((r) => r.employeeId)).size;

  // Pagination
  const totalItems = filteredLogs.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const visibleLogs = filteredLogs.slice((activePage - 1) * pageSize, activePage * pageSize);
  const startItem = totalItems ? (activePage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(activePage * pageSize, totalItems);

  const clearFilters = () => {
    setSearch('');
    setDepartmentFilter('');
    setStatusFilter('');
    setStartDate('');
    setEndDate('');
    setCurrentPage(1);
  };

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
              Check-In Logs
            </h1>
            <p className="text-xs text-[#628097] mt-0.5">
              Review daily check-in and checkout records across all departments.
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
            <span className="text-[11px] font-medium text-[#5c768a]">Daily Records</span>
            <span className="w-8 h-8 rounded-full bg-[#dcfce7] text-[#15803d] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-[#092a32] tracking-tight">{filteredLogs.length}</p>
            <p className="text-[10px] text-[#628097] mt-1">One per employee per day</p>
          </div>
        </Card>

        <Card className="p-4 flex flex-col justify-between min-h-[110px]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium text-[#5c768a]">Employees</span>
            <span className="w-8 h-8 rounded-full bg-[#e0f2fe] text-[#0369a1] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-[#092a32] tracking-tight">{uniqueEmployees}</p>
            <p className="text-[10px] text-[#628097] mt-1">Distinct employees and HODs</p>
          </div>
        </Card>

        <Card className="p-4 flex flex-col justify-between min-h-[110px]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium text-[#5c768a]">Checked Out</span>
            <span className="w-8 h-8 rounded-full bg-[#dcfce7] text-[#15803d] flex items-center justify-center">
              <CheckCircle className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-[#092a32] tracking-tight">{complete}</p>
            <p className="text-[10px] text-[#628097] mt-1">Check-out recorded</p>
          </div>
        </Card>

        <Card className="p-4 flex flex-col justify-between min-h-[110px]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium text-[#5c768a]">No Check-Out</span>
            <span className="w-8 h-8 rounded-full bg-[#fef3c7] text-[#b45309] flex items-center justify-center">
              <Timer className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-[#092a32] tracking-tight">
              {filteredLogs.length - complete}
            </p>
            <p className="text-[10px] text-[#628097] mt-1">Check-in recorded only</p>
          </div>
        </Card>
      </div>

      {/* Main Table Card */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#092a32] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#087f6d]" />
              <span>Attendance History</span>
            </h2>
            <p className="text-xs text-[#628097] mt-0.5">
              Newest check-in first · One record per employee per day
            </p>
          </div>
          <span className="text-xs text-[#628097] font-medium">
            {filteredLogs.length} daily records
          </span>
        </div>

        {/* Filters Toolbar */}
        <div className="flex flex-wrap items-center gap-3 mb-4 text-xs">
          {/* Start Date */}
          <div className="flex items-center gap-1.5">
            <span className="text-[#628097]">From:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setCurrentPage(1);
              }}
              className="h-10 px-2.5 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
            />
          </div>

          {/* End Date */}
          <div className="flex items-center gap-1.5">
            <span className="text-[#628097]">To:</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setCurrentPage(1);
              }}
              className="h-10 px-2.5 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
            />
          </div>

          {/* Search */}
          <div className="relative flex-1 min-w-[180px]">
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

          {/* Department */}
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

          {/* Status */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          >
            <option value="">All Statuses</option>
            <option value="Present">Present</option>
            <option value="Late">Late</option>
            <option value="On Leave">On Leave</option>
          </select>

          <Button variant="secondary" onClick={clearFilters} className="text-xs h-10">
            Clear filters
          </Button>
        </div>

        {/* Table */}
        <DailyAttendanceTable rows={visibleLogs} />

        {/* Pagination Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#edf3f6] mt-4 text-xs text-[#628097]">
          <span>
            Showing {startItem}–{endItem} of {totalItems} records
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

export default CheckInLogs;
