import React from 'react';
import StatCard from '../common/StatCard';
import { Clock, CalendarCheck, CheckCircle } from 'lucide-react';

export default function LeaveStats({
  summary = { pending: 1, onLeave: 1, approved: 2 },
  today = 'Oct 31, 2026',
}) {
  return (
    <section
      className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6"
      aria-label="Leave request totals"
    >
      <StatCard
        label="Pending HR Action"
        value={summary.pending}
        icon={Clock}
        tone="amber"
        detail="Requests awaiting approval"
      />
      <StatCard
        label="Staff Currently on Leave"
        value={summary.onLeave}
        icon={CalendarCheck}
        tone="lavender"
        detail={`Active approved leaves · ${today}`}
      />
      <StatCard
        label="Approved Leave Requests"
        value={summary.approved}
        icon={CheckCircle}
        tone="green"
        detail="Total approved requests"
      />
    </section>
  );
}
