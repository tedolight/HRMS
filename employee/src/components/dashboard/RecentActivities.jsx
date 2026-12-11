import React from 'react';
import { Clock, CheckCircle2, FileText, Award } from 'lucide-react';

export default function RecentActivities() {
  const activities = [
    { id: 1, title: 'Checked in at Main Science Office', time: 'Today at 08:14 AM', icon: Clock, color: 'text-[#0d6b52] bg-[#e6f7f1]' },
    { id: 2, title: 'October 2026 Salary Disbursed', time: 'Nov 01, 2026', icon: CheckCircle2, color: 'text-[#0d6b52] bg-[#e6f7f1]' },
    { id: 3, title: 'Filed Weekly Infrastructure Report', time: 'Nov 20, 2026', icon: FileText, color: 'text-[#4b8397] bg-[#eaf2f7]' },
    { id: 4, title: 'Service Excellence Award Recorded', time: 'Nov 18, 2026', icon: Award, color: 'text-[#a36b0d] bg-[#fff5dd]' },
  ];

  return (
    <div className="bg-white border border-[#dbebe3] rounded-2xl p-5 shadow-sm">
      <h3 className="text-sm font-bold text-[#0a4738] mb-3.5">Recent Activity</h3>
      <div className="space-y-3">
        {activities.map((a) => {
          const Icon = a.icon;
          return (
            <div key={a.id} className="flex items-center gap-3 text-xs">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${a.color}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[#0a4738] truncate">{a.title}</p>
                <p className="text-[11px] text-[#879eab]">{a.time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

