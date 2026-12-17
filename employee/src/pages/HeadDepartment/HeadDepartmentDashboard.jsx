import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck2, CheckCircle2, Clock, ShieldCheck, Users, XCircle, ArrowRight } from 'lucide-react';
import {
  loadHeadDepartmentDashboard,
  decideHeadDepartmentLeaveRequest,
} from '../../services/headDepartment/headDepartmentService.js';
import { useEmployeeStore } from '../../store/index.js';
import LeaveStatusBadge from '../../components/leave/LeaveStatusBadge.jsx';
import { PageContainer, PageItem } from '../../components/common/PageTransition.jsx';

export default function HeadDepartmentDashboard() {
  const user = useEmployeeStore((state) => state.user);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await loadHeadDepartmentDashboard();
      setData(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleQuickDecision(id, status) {
    setBusyId(id);
    setError('');
    try {
      await decideHeadDepartmentLeaveRequest(id, status);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Unable to update leave request.');
    } finally {
      setBusyId('');
    }
  }

  const stats = data?.stats || {
    totalTeamLeaders: 0,
    pendingRequests: 0,
    approvedRequests: 0,
    rejectedRequests: 0,
  };
  const recentRequests = data?.recentRequests || [];
  const teamLeaders = data?.teamLeaders || [];

  const statCards = [
    {
      label: 'Team Leaders',
      value: stats.totalTeamLeaders,
      icon: Users,
      tone: 'bg-[#e6f7f1] text-[#0d6b52]',
    },
    {
      label: 'Pending Leave',
      value: stats.pendingRequests,
      icon: Clock,
      tone: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Approved Leave',
      value: stats.approvedRequests,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Rejected Leave',
      value: stats.rejectedRequests,
      icon: XCircle,
      tone: 'bg-rose-50 text-rose-700',
    },
  ];

  return (
    <PageContainer className="space-y-6 max-w-[1240px]">
      <PageItem>
        <div className="rounded-2xl bg-gradient-to-r from-[#092f24] via-[#0b3d2f] to-[#0d6b52] p-6 text-white shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-semibold text-[#a7f3d0] mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Head Department Portal</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight">
                Welcome, {user?.fullName || 'Head Department'}
              </h1>
              <p className="text-xs text-[#d1fae5]/85 mt-1">
                Review and grant leave permission exclusively for Team Leaders across departments.
              </p>
            </div>
            <Link
              to="/head-department/leave-requests"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#0a4738] text-xs font-bold hover:bg-[#e6f7f1] transition-colors self-start sm:self-auto"
            >
              <CalendarCheck2 className="w-4 h-4" />
              <span>Review Leave Queue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </PageItem>

      <PageItem>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="rounded-xl border border-[#dbeae5] bg-white p-4 shadow-xs flex items-center gap-3.5"
              >
                <span className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${card.tone}`}>
                  <Icon className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold text-[#516d63] uppercase tracking-wide">{card.label}</p>
                  <p className="text-2xl font-bold text-[#0a4738]">{loading ? '—' : card.value}</p>
                </div>
              </div>
            );
          })}
        </div>
      </PageItem>

      {error && (
        <PageItem>
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 font-medium">
            {error}
          </div>
        </PageItem>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <PageItem className="lg:col-span-2">
          <div className="rounded-xl border border-[#dbeae5] bg-white shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-[#eef5f2] flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#0a4738]">Recent Team Leader Leave Requests</h2>
                <p className="text-[11px] text-[#516d63]">Only Team Leader requests appear here.</p>
              </div>
              <Link
                to="/head-department/leave-requests"
                className="text-xs font-semibold text-[#0d6b52] hover:underline"
              >
                View all
              </Link>
            </div>

            {loading ? (
              <div className="p-6 text-center text-xs text-[#516d63]">Loading requests…</div>
            ) : recentRequests.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#516d63]">No Team Leader leave requests yet.</div>
            ) : (
              <div className="divide-y divide-[#eef5f2]">
                {recentRequests.map((req) => {
                  const status = String(req.status || 'PENDING').toUpperCase();
                  const isPending = status === 'PENDING';
                  const isBusy = busyId === req.id;

                  return (
                    <div key={req.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <strong className="text-xs font-semibold text-[#0a4738]">
                            {req.employeeName || req.employeeId}
                          </strong>
                          <LeaveStatusBadge status={status} />
                        </div>
                        <p className="text-[11px] text-[#516d63] mt-0.5">
                          {req.department || 'Department'} · {req.startDate} → {req.endDate} ({req.daysRequested} days)
                        </p>
                      </div>

                      {isPending && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleQuickDecision(req.id, 'APPROVED')}
                            className="px-2.5 py-1.5 rounded-lg bg-[#0d6b52] text-white text-[11px] font-semibold hover:bg-[#0a5742] disabled:opacity-50 cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleQuickDecision(req.id, 'REJECTED')}
                            className="px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 text-[11px] font-semibold hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </PageItem>

        <PageItem>
          <div className="rounded-xl border border-[#dbeae5] bg-white shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-[#eef5f2] flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#0a4738]">Team Leaders</h2>
                <p className="text-[11px] text-[#516d63]">Department leads under your leave authority.</p>
              </div>
              <Link
                to="/head-department/team-leaders"
                className="text-xs font-semibold text-[#0d6b52] hover:underline"
              >
                All
              </Link>
            </div>
            {loading ? (
              <div className="p-6 text-center text-xs text-[#516d63]">Loading…</div>
            ) : teamLeaders.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#516d63]">No Team Leaders assigned yet.</div>
            ) : (
              <div className="divide-y divide-[#eef5f2]">
                {teamLeaders.slice(0, 6).map((leader) => (
                  <div key={leader.id} className="px-5 py-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0a4738] truncate">{leader.fullName}</p>
                      <p className="text-[11px] text-[#516d63] truncate">{leader.department || 'Unassigned'}</p>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#e6f7f1] text-[#0d6b52]">
                      {leader.id}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </PageItem>
      </div>
    </PageContainer>
  );
}
