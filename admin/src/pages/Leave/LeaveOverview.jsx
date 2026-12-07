import { useState, useMemo, useEffect } from 'react';
import {
  CalendarCheck,
  Shield,
  Plus,
  Search,
} from 'lucide-react';
import Card from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import LeaveStats from '../../components/leave/LeaveStats';
import LeaveRequestsTable from '../../components/leave/LeaveRequestsTable';
import LeaveActionModal from '../../components/leave/LeaveActionModal';
import LeaveRequestModal from '../../components/leave/LeaveRequestModal';
import useAdminStore from '../../store';
import { PageContainer } from '../../components/common/PageTransition';
import { toast } from 'sonner';

const STATUS_FILTERS = [
  { value: '', label: 'All Requests' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
];

export const LeaveOverview = ({ onNavigate, initialStatus = '' }) => {
  const leaveRequests = useAdminStore((state) => state.leaveRequests || []);
  const leaveBalances = useAdminStore((state) => state.leaveBalances || []);
  const leaveSettings = useAdminStore((state) => state.leaveSettings || { defaultEntitlement: 90, maxBalance: 90 });
  const hydrateFromBackend = useAdminStore((state) => state.hydrateFromBackend);
  const updateLeaveStatus = useAdminStore((state) => state.updateLeaveStatus);
  const addLeaveRequest = useAdminStore((state) => state.addLeaveRequest);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [roleFilter, setRoleFilter] = useState('DEPARTMENT_HEAD');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [actionModal, setActionModal] = useState(null); // { id, status }
  const [newRequestOpen, setNewRequestOpen] = useState(false);

  useEffect(() => {
    hydrateFromBackend?.();
  }, [hydrateFromBackend]);

  // Combine leave requests with corresponding balance objects
  const enrichedRows = useMemo(() => {
    return leaveRequests.map((req) => {
      const balance = leaveBalances.find((b) => b.employeeId === req.employeeId) || {
        accrued: 90,
        used: req.status === 'APPROVED' ? req.daysRequested : 0,
        remaining: 90 - (req.status === 'APPROVED' ? req.daysRequested : 0),
      };

      return {
        ...req,
        balance,
      };
    });
  }, [leaveRequests, leaveBalances]);

  // Filtered rows
  const filteredRows = useMemo(() => {
    const q = search.toLowerCase().trim();
    return enrichedRows.filter((row) => {
      const name = row.name || row.employeeName || '';
      const matchesSearch =
        !q ||
        name.toLowerCase().includes(q) ||
        row.employeeId?.toLowerCase().includes(q) ||
        row.id?.toLowerCase().includes(q) ||
        row.department?.toLowerCase().includes(q);

      const matchesStatus =
        !statusFilter || (row.status || '').toUpperCase() === statusFilter;

      const isHead =
        row.isDepartmentHead ||
        row.employeeRole === 'DEPARTMENT_HEAD' ||
        row.portalRole === 'Head of Department';
      const matchesRole =
        !roleFilter ||
        (roleFilter === 'DEPARTMENT_HEAD' && isHead) ||
        (roleFilter === 'EMPLOYEE' && !isHead);

      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [enrichedRows, search, statusFilter, roleFilter]);

  // Stats summary
  const summary = useMemo(() => {
    const pending = leaveRequests.filter((r) => (r.status || '').toUpperCase() === 'PENDING').length;
    const approved = leaveRequests.filter((r) => (r.status || '').toUpperCase() === 'APPROVED').length;
    const onLeave = leaveRequests.filter((r) => (r.status || '').toUpperCase() === 'APPROVED').length > 0 ? 1 : 0;
    return { pending, approved, onLeave };
  }, [leaveRequests]);

  // Pagination
  const totalItems = filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const visibleRows = filteredRows.slice((activePage - 1) * pageSize, activePage * pageSize);
  const startItem = totalItems ? (activePage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(activePage * pageSize, totalItems);

  const handleActionClick = (id, nextStatus) => {
    const req = enrichedRows.find((r) => r.id === id);
    if (req) {
      setActionModal({ request: req, status: nextStatus });
    }
  };

  const handleActionConfirm = async (id, newStatus, remarks) => {
    try {
      await updateLeaveStatus(id, newStatus, remarks);
      setActionModal(null);
      toast.success(`Leave request ${id} marked as ${newStatus.toLowerCase()}.`);
    } catch (err) {
      toast.error(err?.message || 'Unable to update leave status.');
    }
  };

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <PageContainer className="space-y-5 pb-8 min-w-0">
      {/* Page Heading matching template */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-full bg-[#d8f8ee] text-[#05695c] flex items-center justify-center shrink-0">
            <CalendarCheck className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#092a32] tracking-tight">
              Leave Approvals &amp; Entitlement Management
            </h1>
            <p className="text-xs text-[#628097] mt-0.5">
              HR Admin approves Department Head leave requests (staff leave is approved by their Department Head). Annual cap: {leaveSettings.defaultEntitlement || 90} days.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap">
          <Button
            variant="secondary"
            onClick={() => {
              if (onNavigate) {
                onNavigate('/leave/settings');
              } else {
                window.history.pushState(null, '', '/leave/settings');
                window.dispatchEvent(new PopStateEvent('popstate'));
              }
            }}
            className="flex items-center gap-2"
          >
            <Shield className="w-4 h-4 text-[#087f6d]" />
            <span>Leave Settings</span>
          </Button>

          <Button
            variant="primary"
            onClick={() => setNewRequestOpen(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Request</span>
          </Button>
        </div>
      </div>

      {/* 3 Stat Cards matching template */}
      <LeaveStats summary={summary} today={todayFormatted} />

      {/* Filter Card matching Image 1 */}
      <Card className="p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { value: 'DEPARTMENT_HEAD', label: 'Department Heads (HR Approval)' },
            { value: '', label: 'All Staff Requests' },
            { value: 'EMPLOYEE', label: 'Department Employees' },
          ].map((r) => (
            <button
              key={r.value || 'all-roles'}
              type="button"
              onClick={() => {
                setRoleFilter(r.value);
                setCurrentPage(1);
              }}
              className={`min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                roleFilter === r.value
                  ? 'bg-[#092a32] text-white'
                  : 'bg-[#f4f8f9] text-[#466b82] hover:bg-[#e7f1f0]'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-[#658da0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by employee name, serial number, department…"
              className="w-full h-11 pl-10 pr-4 text-xs border border-[#d6e4e8] rounded-xl text-[#092a32] placeholder-[#628097] bg-white focus:outline-none focus:border-[#087f6d]"
            />
          </div>

          {/* Status Filter Pills matching Image 1 */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => {
                  setStatusFilter(f.value);
                  setCurrentPage(1);
                }}
                className={`min-h-[38px] px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${statusFilter === f.value
                  ? 'bg-[#087f6d] text-white shadow-2xs'
                  : 'bg-[#f0f5f7] text-[#466b82] hover:bg-[#e2efeb]'
                  }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Table Card matching Image 1 */}
      <Card className="p-4 sm:p-5 overflow-hidden">
        <LeaveRequestsTable
          rows={visibleRows}
          maxBalance={leaveSettings.maxBalance || 90}
          onAction={handleActionClick}
          onEdit={(row) => handleActionClick(row.id, 'PENDING')}
        />

        {/* Empty state */}
        {filteredRows.length === 0 && (
          <div className="py-12 flex flex-col items-center justify-center text-center text-[#628097]">
            <CalendarCheck className="w-10 h-10 mb-2 opacity-50" />
            <h3 className="text-sm font-semibold text-[#092a32]">No matching leave requests</h3>
            <p className="text-xs text-[#628097] mt-1">
              Try adjusting your search query or status filter.
            </p>
          </div>
        )}

        {/* Pagination Footer matching template */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#edf3f6] mt-4 text-xs text-[#628097]">
          <span>
            Showing {startItem}–{endItem} of {totalItems} requests
          </span>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs text-[#628097]">
              <span>Rows</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="py-1 px-2 border border-[#d6e4e8] rounded-[5px] bg-white text-[#466b82] text-xs focus:outline-none focus:border-[#087f6d]"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </label>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={activePage === 1}
                className="w-7 h-7 inline-flex items-center justify-center rounded-[6px] border border-[#d6e4e8] text-[#466b82] hover:bg-[#edf7f3] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                &larr;
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setCurrentPage(num)}
                  className={`min-w-[28px] h-7 px-2 rounded-[6px] text-xs font-semibold transition-colors ${activePage === num
                    ? 'bg-[#087f6d] text-white shadow-2xs'
                    : 'text-[#466b82] hover:bg-[#edf7f3]'
                    }`}
                >
                  {num}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={activePage >= totalPages}
                className="w-7 h-7 inline-flex items-center justify-center rounded-[6px] border border-[#d6e4e8] text-[#466b82] hover:bg-[#edf7f3] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                &rarr;
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Page Footer matching template */}
      <footer className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-[10px] text-[#74909b] pt-3 pb-2 border-t border-[#edf3f6]">
        <span className="flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-[#087f6d]" />
          <span>Renews to {leaveSettings.defaultEntitlement || 90} days on Meskerem 1 · No carryover · Pending requests do not deduct leave.</span>
        </span>
        <span>Hadiya Science · IT Department</span>
      </footer>

      {/* Decision / Manage Modal */}
      {actionModal && (
        <LeaveActionModal
          isOpen={true}
          onClose={() => setActionModal(null)}
          request={actionModal.request}
          status={actionModal.status}
          onConfirm={handleActionConfirm}
        />
      )}

      {/* New Request Modal */}
      <LeaveRequestModal
        isOpen={newRequestOpen}
        onClose={() => setNewRequestOpen(false)}
        onSave={(data) => {
          addLeaveRequest(data);
          setStatusFilter('PENDING');
        }}
      />
    </PageContainer>
  );
};

export default LeaveOverview;
