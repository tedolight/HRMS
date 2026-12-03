import React from 'react';
import { Card, CardHeader, CardTitle } from '../common/Card';
import useAdminStore from '../../store';
import { formatRelativeTime } from '../../utils/formatters/formatDate';
import { CalendarOff, DollarSign, UserCheck, Briefcase } from 'lucide-react';

const icons = {
  leave: CalendarOff,
  payroll: DollarSign,
  recruitment: Briefcase,
  system: UserCheck,
};

export const RecentActivity = ({ onNavigate }) => {
  const notifications = useAdminStore((state) => state.notifications);

  return (
    <Card className="p-6">
      <CardHeader>
        <CardTitle>Recent Administrative Activity</CardTitle>
        <button
          onClick={() => onNavigate?.('/notifications')}
          className="text-xs font-semibold text-primary hover:underline"
        >
          View all
        </button>
      </CardHeader>

      <div className="mt-4 divide-y divide-slate-100">
        {notifications.slice(0, 5).map((item) => {
          const Icon = icons[item.type] || UserCheck;

          return (
            <div key={item.id} className="py-3 flex items-start gap-3 first:pt-0 last:pb-0">
              <div className="p-2 rounded-xl bg-slate-100 text-primary flex-shrink-0 mt-0.5">
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h5 className="text-xs font-bold text-slate-900 truncate">
                    {item.title}
                  </h5>
                  <span className="text-[10px] text-slate-400 whitespace-nowrap">
                    {formatRelativeTime(item.timestamp)}
                  </span>
                </div>
                <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                  {item.message}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

export default RecentActivity;
