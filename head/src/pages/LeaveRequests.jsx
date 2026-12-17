import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarCheck2, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import {
  loadLeaveRequests,
  decideLeaveRequest,
} from '../services/headDepartmentService.js';

function StatusBadge({ status }) {
  const s = String(status || 'PENDING').toUpperCase();
  const style =
    s === 'APPROVED'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : s === 'REJECTED'
        ? 'bg-rose-50 text-rose-700 border-rose-200'
        : 'bg-amber-50 text-amber-700 border-amber-200';
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold border ${style}`}>
      {s}
    </span>
  );
}

export default function LeaveRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('PENDING');
  const [busyId, setBusyId] = useState('');
  const [rejectingId, setRejectingId] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await loadLeaveRequests();
      setRequests(data?.requests || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    if (filter === 'ALL') return requests;
    return requests.filter((r) => String(r.status || 'PENDING').toUpperCase() === filter);
  }, [filter, requests]);

  const counts = useMemo(() => ({
    PENDING: requests.filter((r) => String(r.status || 'PENDING').toUpperCase() === 'PENDING').length,
    APPROVED: requests.filter((r) => String(r.status || '').toUpperCase() === 'APPROVED').length,
    REJECTED: requests.filter((r) => String(r.status || '').toUpperCase() === 'REJECTED').length,
  }), [requests]);

  async function handleAction(id, status, note = '') {
    setBusyId(id);
    setError('');
    try {
      const updated = await decideLeaveRequest(id, status, note);
      setRequests((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      setRejectingId('');
      setReason('');
      toast.success(`Leave request ${status.toLowerCase()}.`);
    } catch (err) {
      const msg = err?.message || 'Unable to update leave request.';
      setError(msg);
      toast.error(msg);
    } finally {
      setBusyId('');
    }
  }

  return (
    <div className="space-y-5 max-w-[1240px]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-xl bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center shrink-0">
            <CalendarCheck2 className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#0a4738] tracking-tight">
              Team Leader Leave Permissions
            </h1>
            <p className="text-xs text-[#516d63] mt-0.5">
              Approve or reject leave requests submitted by Team Leaders.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { key: 'PENDING', label: `Pending (${counts.PENDING})` },
            { key: 'APPROVED', label: `Approved (${counts.APPROVED})` },
            { key: 'REJECTED', label: `Rejected (${counts.REJECTED})` },
            { key: 'ALL', label: `All (${requests.length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                filter === tab.key
                  ? 'bg-[#0d6b52] text-white'
                  : 'bg-white border border-[#dbeae5] text-[#43685b] hover:bg-[#f2f9f6]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 font-medium">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-[#dbeae5] bg-white shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#516d63]">Loading leave requests…</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#516d63] flex flex-col items-center gap-2">
            <Clock className="w-6 h-6 text-[#8eb2a5]" />
            <span>No Team Leader leave requests match this filter.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#e8f2ee] bg-[#f7fbf9] text-[#516d63] uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 font-semibold">Team Leader</th>
                  <th className="py-3 px-4 font-semibold">Department</th>
                  <th className="py-3 px-4 font-semibold">Dates</th>
                  <th className="py-3 px-4 font-semibold">Days</th>
                  <th className="py-3 px-4 font-semibold">Reason</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef5f2]">
                {filtered.map((req) => {
                  const status = String(req.status || 'PENDING').toUpperCase();
                  const isPending = status === 'PENDING';
                  const isBusy = busyId === req.id;

                  return (
                    <React.Fragment key={req.id}>
                      <tr className="hover:bg-[#fafdfc]">
                        <td className="py-3.5 px-4">
                          <strong className="block text-[#0a4738] font-semibold">
                            {req.employeeName || req.employeeId}
                          </strong>
                          <small className="text-[11px] text-[#7c988e]">{req.employeeId}</small>
                        </td>
                        <td className="py-3.5 px-4 text-[#43685b]">{req.department || '—'}</td>
                        <td className="py-3.5 px-4 text-[#0a4738] whitespace-nowrap">
                          {req.startDate} → {req.endDate}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-[#0a4738]">{req.daysRequested}</td>
                        <td className="py-3.5 px-4 text-[#516d63] max-w-[260px]">
                          <p>{req.reason || '—'}</p>
                          {req.decisionReason && (
                            <p className="mt-1 text-[11px] text-[#7c988e]">Note: {req.decisionReason}</p>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={status} />
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          {isPending ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleAction(req.id, 'APPROVED')}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0d6b52] text-white font-semibold hover:bg-[#0a5742] disabled:opacity-50 cursor-pointer"
                              >
                                <CheckCircle2 size={14} />
                                <span>Approve</span>
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => {
                                  setRejectingId(rejectingId === req.id ? '' : req.id);
                                  setReason('');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 font-semibold hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                              >
                                <XCircle size={14} />
                                <span>Reject</span>
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-[#7c988e]">
                              {req.decidedBy ? `By ${req.decidedBy}` : req.decisionDate || 'Decided'}
                            </span>
                          )}
                        </td>
                      </tr>
                      {rejectingId === req.id && (
                        <tr className="bg-red-50/40">
                          <td colSpan={7} className="px-4 py-3">
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                              <input
                                type="text"
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder="Enter rejection reason (optional)..."
                                className="flex-1 h-9 px-3 text-xs rounded-lg border border-red-200 bg-white text-[#092a32] focus:outline-none focus:border-red-400"
                              />
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleAction(req.id, 'REJECTED', reason)}
                                  className="h-9 px-3 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                                >
                                  Confirm Reject
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setRejectingId('')}
                                  className="h-9 px-3 rounded-lg border border-[#dbeae5] bg-white text-xs font-semibold text-[#43685b] hover:bg-[#f2f9f6] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
