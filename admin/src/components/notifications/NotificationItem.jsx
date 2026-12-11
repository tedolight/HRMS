import React from 'react';
import { CalendarOff, Receipt, Users, Info, Trash2, Check } from 'lucide-react';
import { formatRelativeTime } from '../../utils/formatters/formatDate';

const typeIcons = {
  leave: CalendarOff,
  payroll: Receipt,
  recruitment: Users,
  system: Info,
};

export const NotificationItem = ({
  notification,
  onMarkRead,
  onDelete,
}) => {
  const Icon = typeIcons[notification.type] || Info;

  return (
    <div
      onClick={() => onMarkRead?.(notification.id)}
      className={`flex items-start gap-3.5 p-4 rounded-xl border transition-all cursor-pointer ${
        !notification.read
          ? 'bg-primary/5 border-primary/20'
          : 'bg-white border-slate-100 hover:bg-slate-50'
      }`}
    >
      <div className="p-2.5 rounded-xl bg-slate-100 text-primary flex-shrink-0">
        <Icon className="w-5 h-5" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-slate-900 truncate">
            {notification.title}
          </h4>
          <span className="text-[11px] text-slate-400 whitespace-nowrap">
            {formatRelativeTime(notification.timestamp)}
          </span>
        </div>
        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
          {notification.message}
        </p>
      </div>

      <div className="flex items-center gap-1">
        {!notification.read && (
          <span className="w-2.5 h-2.5 rounded-full bg-primary" title="Unread" />
        )}
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(notification.id);
            }}
            className="p-1.5 text-slate-300 hover:text-rose-500 rounded-lg transition-colors ml-2"
            title="Delete Notification"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default NotificationItem;
