import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarCheck, Check, X, Search, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import {
  loadDepartmentLeave,
  updateDepartmentLeaveStatus,
} from '../../services/department/departmentService.js';
import { PageContainer, PageItem } from '../../components/common/PageTransition.jsx';

const STATUS_TABS = [
  { value: '', label: 'All Requests' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
];

function formatDateLabel(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(`${String(dateStr).slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export default function TeamLeaveApprovals() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [actionTarget, setActionTarget] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await loadDepartmentLeave();
      setData(res);
    } catch (err) {
      toast.error(err?.message || 'Unable to load department leave requests.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => void load(false), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const requests = useMemo(() => data?.requests || [], [data]);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((req) => {
      const matchesStatus = !statusFilter || String(req.status).toUpperCase() === statusFilter;
      const matchesSearch =
        !q ||
        [req.employeeName, req.employeeId, req.id, req.reason]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(q));
      return matchesStatus && matchesSearch;
    });
  }, [requests, statusFilter, search]);

  const summary = useMemo(
    () => ({
      total: requests.length,
      pending: requests.filter((r) => r.status === 'PENDING').length,
      approved: requests.filter((r) => r.status === 'APPROVED').length,
      rejected: requests.filter((r) => r.status === 'REJECTED').length,
    }),
    [requests]
  );

  const openModal = (request, status) => {
    setActionTarget({ request, status });
    setRemarks(request.decisionReason || '');
  };

  const handleConfirmDecision = async (e) => {
    e.preventDefault();
    if (!actionTarget) return;
    if (actionTarget.status === 'REJECTED' && !remarks.trim()) {
      toast.error('Please enter a short reason when rejecting a leave request.');
      return;
    }
    setSubmitting(true);
    try {
      await updateDepartmentLeaveStatus(
        actionTarget.request.id,
        actionTarget.status,
        remarks.trim()
      );
      toast.success(
        `Leave request ${actionTarget.request.id} marked as ${actionTarget.status.toLowerCase()}.`
      );
      setActionTarget(null);
      setRemarks('');
      await load(false);
    } catch (err) {
      toast.error(err?.message || 'Unable to update leave request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageContainer className="space-y-5 max-w-[1240px]">
      <PageItem>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-xl bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center shrink-0">
              <CalendarCheck className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-[#0a4738] tracking-tight">
                Team Leave Approvals
              </h1>
              <p className="text-xs text-[#516d63] mt-0.5">
                Approve or reject leave requests from employees in{' '}
                {data?.department?.name || 'your department'}. Head leave requests are reviewed by HR Admin.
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

      <PageItem>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-[#dbebe3] bg-white p-4">
            <p className="text-[11px] font-semibold text-[#516d63]">Pending Approval</p>
            <p className="text-2xl font-bold text-[#916008] mt-1">{summary.pending}</p>
          </div>
          <div className="rounded-xl border border-[#dbebe3] bg-white p-4">
            <p className="text-[11px] font-semibold text-[#516d63]">Approved</p>
            <p className="text-2xl font-bold text-[#08763d] mt-1">{summary.approved}</p>
          </div>
          <div className="rounded-xl border border-[#dbebe3] bg-white p-4">
            <p className="text-[11px] font-semibold text-[#516d63]">Rejected</p>
            <p className="text-2xl font-bold text-[#b4213e] mt-1">{summary.rejected}</p>
          </div>
          <div className="rounded-xl border border-[#dbebe3] bg-white p-4">
            <p className="text-[11px] font-semibold text-[#516d63]">Total Requests</p>
            <p className="text-2xl font-bold text-[#0a4738] mt-1">{summary.total}</p>
          </div>
        </div>
      </PageItem>

      <PageItem>
        <section className="overflow-hidden rounded-xl border border-[#dbebe3] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 p-5 border-b border-[#edf5f1]">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="w-4 h-4 text-[#7c988e] pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee name, ID, or reason"
                className="min-h-10 w-full rounded-lg border border-[#dbebe3] bg-[#f7fbf9] pl-9 pr-3 text-[13px] text-[#0a4738] focus:bg-white focus:border-[#0d6b52] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  className={`min-h-9 px-3.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    statusFilter === tab.value
                      ? 'bg-[#0d6b52] text-white'
                      : 'bg-[#f0f5f7] text-[#466b82] hover:bg-[#e2efeb]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[#f7fafb] text-[10px] font-bold uppercase tracking-wider text-[#516d63] border-b border-[#edf5f1]">
                  <th className="py-3.5 px-4">Employee</th>
                  <th className="py-3.5 px-4">Leave Dates</th>
                  <th className="py-3.5 px-4">Days</th>
                  <th className="py-3.5 px-4">Remaining Balance</th>
                  <th className="py-3.5 px-4">Reason</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf5f1]">
                {filtered.map((req) => (
                  <tr key={req.id} className="hover:bg-[#fbfdfc]">
                    <td className="py-3.5 px-4">
                      <strong className="block font-bold text-[#0a4738]">
                        {req.employeeName}
                      </strong>
                      <span className="font-mono text-[10px] text-[#7c988e]">
                        {req.employeeId} · {req.id}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#0a4738]">
                      <div className="font-semibold">{formatDateLabel(req.startDate)}</div>
                      <small className="text-[#7c988e]">to {formatDateLabel(req.endDate)}</small>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#0a4738]">
                      {req.daysRequested} {req.daysRequested === 1 ? 'day' : 'days'}
                    </td>
                    <td className="py-3.5 px-4 text-[#516d63]">
                      <strong className="text-[#0d6b52]">{req.balance?.remaining ?? '—'}</strong> /{' '}
                      {req.balance?.accrued ?? data?.maxBalance ?? 90} days
                    </td>
                    <td className="py-3.5 px-4 text-[#516d63] max-w-[240px]">
                      <p className="line-clamp-2">{req.reason || '—'}</p>
                      {req.decisionReason && (
                        <small className="block text-[10px] text-[#7c988e] mt-0.5">
                          Note: {req.decisionReason}
                        </small>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          req.status === 'APPROVED'
                            ? 'bg-[#daf9e6] text-[#08763d]'
                            : req.status === 'REJECTED'
                              ? 'bg-[#ffe3e8] text-[#b4213e]'
                              : 'bg-[#fff1d7] text-[#916008]'
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {req.status === 'PENDING' ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openModal(req, 'APPROVED')}
                            className="inline-flex items-center gap-1 rounded-md bg-[#0d6b52] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#0a5742] cursor-pointer"
                          >
                            <Check size={13} />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openModal(req, 'REJECTED')}
                            className="inline-flex items-center gap-1 rounded-md bg-[#fff0f3] px-2.5 py-1.5 text-[11px] font-semibold text-[#b4213e] border border-[#f5c8d2] hover:bg-[#ffe3e8] cursor-pointer"
                          >
                            <X size={13} />
                            <span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#7c988e]">Reviewed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!loading && filtered.length === 0 && (
              <p className="p-8 text-center text-xs text-[#7c988e]">
                No department employee leave requests match your filter.
              </p>
            )}
            {loading && (
              <p className="p-8 text-center text-xs text-[#7c988e]">
                Loading department leave requests…
              </p>
            )}
          </div>
        </section>
      </PageItem>

      {actionTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleConfirmDecision}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-[#dbebe3] space-y-4"
          >
            <h2 className="text-base font-bold text-[#0a4738]">
              {actionTarget.status === 'APPROVED' ? 'Approve Leave Request' : 'Reject Leave Request'}
            </h2>
            <p className="text-xs text-[#516d63]">
              <strong>{actionTarget.request.employeeName}</strong> ({actionTarget.request.employeeId}) ·{' '}
              {actionTarget.request.daysRequested} days ({formatDateLabel(actionTarget.request.startDate)} –{' '}
              {formatDateLabel(actionTarget.request.endDate)})
            </p>
            <div>
              <label className="block text-xs font-semibold text-[#0a4738] mb-1">
                Decision Remarks {actionTarget.status === 'REJECTED' ? '*' : '(Optional)'}
              </label>
              <textarea
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                required={actionTarget.status === 'REJECTED'}
                placeholder="Enter approval or rejection notes…"
                className="w-full rounded-lg border border-[#dbebe3] p-2.5 text-xs text-[#0a4738] focus:border-[#0d6b52] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActionTarget(null)}
                className="px-4 py-2 rounded-lg border border-[#dbebe3] text-xs font-semibold text-[#516d63] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`px-4 py-2 rounded-lg text-xs font-semibold text-white cursor-pointer disabled:opacity-60 ${
                  actionTarget.status === 'APPROVED'
                    ? 'bg-[#0d6b52] hover:bg-[#0a5742]'
                    : 'bg-[#b4213e] hover:bg-[#931a32]'
                }`}
              >
                {submitting
                  ? 'Saving…'
                  : actionTarget.status === 'APPROVED'
                    ? 'Confirm Approval'
                    : 'Confirm Rejection'}
              </button>
            </div>
          </form>
        </div>
      )}
    </PageContainer>
  );
}
