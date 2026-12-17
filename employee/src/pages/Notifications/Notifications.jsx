import React from 'react';
import { Bell, Check } from 'lucide-react';
import { toast } from 'sonner';
import NotificationList from '../../components/notifications/NotificationList';
import useEmployeeStore from '../../store';
import { PageContainer, PageItem } from '../../components/common/PageTransition.jsx';

export default function Notifications() {
  const { notifications, markNotificationsRead } = useEmployeeStore();
  const list = notifications || [];
  const unreadCount = list.filter((n) => !n.read).length;

  return (
    <PageContainer className="space-y-6 select-none max-w-4xl mx-auto">
      <PageItem>
      <div className="bg-white border border-[#dbebe3] rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center shrink-0">
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0a4738]">System & Department Notifications</h2>
            <p className="text-xs text-[#7c988e]">
              {unreadCount > 0 ? `${unreadCount} unread notices requiring your attention` : 'All notices have been marked as read'}
            </p>
          </div>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => {
              markNotificationsRead();
              toast.success('All notifications marked as read');
            }}
            className="px-3.5 py-2 rounded-lg border border-[#c1e8df] bg-[#e6f7f1] text-[#0d6b52] text-xs font-semibold flex items-center gap-1.5 cursor-pointer active:scale-[0.98] transition-all"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Mark all as read</span>
          </button>
        )}
      </div>
      </PageItem>

      <PageItem>
      <div className="bg-white border border-[#dbebe3] rounded-2xl p-6 shadow-sm">
        <NotificationList />
      </div>
      </PageItem>
    </PageContainer>
  );
}

