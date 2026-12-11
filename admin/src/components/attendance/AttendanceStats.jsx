import React from 'react';
import { Users, CheckCircle, Clock, UserMinus, Calendar, AlertCircle } from 'lucide-react';
import Card from '../common/Card';

export function AttendanceStats({ summary = {} }) {
  const cards = [
    {
      label: 'Total Staff',
      value: summary.total ?? 5,
      icon: Users,
      tone: 'green',
      detail: 'One person per day',
    },
    {
      label: 'Present',
      value: summary.Present ?? summary.present ?? 3,
      icon: CheckCircle,
      tone: 'green',
      detail: 'Excludes late arrivals',
    },
    {
      label: 'Late',
      value: summary.Late ?? summary.late ?? 1,
      icon: Clock,
      tone: 'amber',
      detail: 'Supplied daily status',
    },
    {
      label: 'Absent',
      value: summary.Absent ?? summary.absent ?? 0,
      icon: UserMinus,
      tone: 'rose',
      detail: 'Explicit absence records',
    },
    {
      label: 'On Leave',
      value: summary['On Leave'] ?? summary.onLeave ?? 1,
      icon: Calendar,
      tone: 'lavender',
      detail: 'Supplied leave status',
    },
    {
      label: 'No Data',
      value: summary['No data'] ?? summary.noData ?? 0,
      icon: AlertCircle,
      tone: 'blue',
      detail: 'Status not available',
    },
  ];

  const toneBg = {
    green: 'bg-[#dcfce7] text-[#15803d]',
    amber: 'bg-[#fef3c7] text-[#b45309]',
    rose: 'bg-[#fee2e2] text-[#b91c1c]',
    lavender: 'bg-[#ede9fe] text-[#6d28d9]',
    blue: 'bg-[#e0f2fe] text-[#0369a1]',
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5 mb-5">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <Card key={c.label} className="p-4 flex flex-col justify-between min-h-[110px]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-medium text-[#5c768a] truncate">{c.label}</span>
              <span className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${toneBg[c.tone]}`}>
                <Icon className="w-3.5 h-3.5" />
              </span>
            </div>
            <div>
              <p className="text-2xl font-bold text-[#092a32] tracking-tight">{c.value}</p>
              <p className="text-[10px] text-[#628097] mt-1 truncate">{c.detail}</p>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

export default AttendanceStats;
