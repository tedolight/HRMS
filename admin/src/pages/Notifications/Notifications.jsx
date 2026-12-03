import React, { useState, useMemo } from 'react';
import { PageContainer, PageItem } from '../../components/common/PageTransition';
import {
  Bell,
  Mail,
  Clock,
  Search,
  Check,
  CheckCircle,
  Settings,
  Calendar,
  AlertTriangle,
  Megaphone,
} from 'lucide-react';
import Card from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import useAdminStore from '../../store';
import { resolveAdminNotificationRoute } from '../../routes/config/routes';

export const Notifications = ({ onNavigate }) => {
  const storeNotifications = useAdminStore((state) => state.notifications) || [];
  const markNotificationAsRead = useAdminStore((state) => state.markNotificationAsRead);
  const markAllNotificationsAsRead = useAdminStore((state) => state.markAllNotificationsAsRead);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Default notifications mock if store is empty
  const defaultNotifications = useMemo(() => {
    if (storeNotifications.length > 0) return storeNotifications;
    return [
      {
        id: 'NOTIF-01',
        title: 'New Annual Leave Request Awaiting Action',
        message: 'Tesfaye Alemayew (5601) has submitted a request for 7 days annual leave.',
        category: 'LEAVE',
        date: '2026-11-23 08:30 AM',
        read: false,
      },
      {
        id: 'NOTIF-02',
        title: 'Late Clock-in Detected',
        message: 'Tsedeke Wondimu (2121) clocked in at 08:42 AM (27 minutes past grace limit).',
        category: 'ATTENDANCE',
        date: '2026-11-23 08:45 AM',
        read: false,
      },
      {
        id: 'NOTIF-03',
        title: 'Department Circular Published',
        message: 'Upcoming National Holiday Schedule - Ethiopian Calendar notice has been posted.',
        category: 'ANNOUNCEMENT',
        date: '2026-11-18 10:15 AM',
        read: true,
      },
      {
        id: 'NOTIF-04',
        title: 'Candidate Application Received',
        message: 'New candidate submission for Senior Cloud Systems Architect (Ref: JOB-901).',
        category: 'RECRUITMENT',
        date: '2026-11-16 02:20 PM',
        read: true,
      },
    ];
  }, [storeNotifications]);

  const unreadCount = defaultNotifications.filter((n) => !n.read).length;
  const reviewCount = defaultNotifications.filter((n) => n.category === 'LEAVE' || n.category === 'RECRUITMENT').length;

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return defaultNotifications.filter((n) => {
      const matchesSearch =
        !q ||
        n.title?.toLowerCase().includes(q) ||
        n.message?.toLowerCase().includes(q);
      const matchesCat = !categoryFilter || n.category === categoryFilter;
      const matchesStatus =
        !statusFilter ||
        (statusFilter === 'unread' && !n.read) ||
        (statusFilter === 'read' && n.read);

      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [defaultNotifications, search, categoryFilter, statusFilter]);

  const getCategoryIcon = (cat) => {
    switch (cat) {
      case 'LEAVE':
        return Calendar;
      case 'ATTENDANCE':
        return Clock;
      case 'ANNOUNCEMENT':
        return Megaphone;
      default:
        return Bell;
    }
  };

  return (
    <PageContainer className="space-y-6 pb-12 min-w-0">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-full bg-[#d8f8ee] text-[#05695c] flex items-center justify-center shrink-0">
            <Bell className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#092a32] tracking-tight">
              Notifications
            </h1>
            <p className="text-xs text-[#628097] mt-0.5">
              Keep up with announcements and requests awaiting your review.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            variant="secondary"
            onClick={() => {
              if (onNavigate) onNavigate('/settings');
              else {
                window.history.pushState(null, '', '/settings');
                window.dispatchEvent(new PopStateEvent('popstate'));
              }
            }}
            className="flex items-center gap-1.5 text-xs"
          >
            <Settings className="w-4 h-4" />
            <span>Notification settings</span>
          </Button>

          <Button
            variant="secondary"
            disabled={!unreadCount}
            onClick={markAllNotificationsAsRead}
            className="flex items-center gap-1.5 text-xs"
          >
            <Check className="w-4 h-4 text-[#087f6d]" />
            <span>Mark all as read</span>
          </Button>
        </div>
      </div>

      {/* 3 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center gap-3.5">
          <span className="w-10 h-10 rounded-full bg-[#dcfce7] text-[#15803d] flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </span>
          <div>
            <span className="text-[11px] font-medium text-[#5c768a]">Total notifications</span>
            <p className="text-2xl font-bold text-[#092a32] tracking-tight">{defaultNotifications.length}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3.5">
          <span className="w-10 h-10 rounded-full bg-[#fef3c7] text-[#b45309] flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5" />
          </span>
          <div>
            <span className="text-[11px] font-medium text-[#5c768a]">Unread</span>
            <p className="text-2xl font-bold text-[#092a32] tracking-tight">{unreadCount}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3.5">
          <span className="w-10 h-10 rounded-full bg-[#e0f2fe] text-[#0369a1] flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </span>
          <div>
            <span className="text-[11px] font-medium text-[#5c768a]">Awaiting review</span>
            <p className="text-2xl font-bold text-[#092a32] tracking-tight">{reviewCount}</p>
          </div>
        </Card>
      </div>

      {/* Main Card */}
      <Card className="p-5">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-4 text-xs">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#658da0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notifications…"
              className="w-full h-10 pl-9 pr-3 text-xs border border-[#d6e4e8] rounded-lg text-[#092a32] placeholder-[#628097] bg-white focus:outline-none focus:border-[#087f6d]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          >
            <option value="">All Categories</option>
            <option value="LEAVE">Leave Requests</option>
            <option value="ATTENDANCE">Attendance &amp; Clock-in</option>
            <option value="ANNOUNCEMENT">Announcements</option>
            <option value="RECRUITMENT">Recruitment</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          >
            <option value="">All Statuses</option>
            <option value="unread">Unread only</option>
            <option value="read">Read only</option>
          </select>

          {!!(search || categoryFilter || statusFilter) && (
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setCategoryFilter('');
                setStatusFilter('');
              }}
              className="text-xs h-10"
            >
              Clear filters
            </Button>
          )}
        </div>

        <p className="text-[11px] text-[#628097] mb-3">
          Showing {filtered.length} of {defaultNotifications.length} notifications
        </p>

        {/* Notifications List */}
        <div className="divide-y divide-[#edf3f6] border border-[#edf3f6] rounded-lg">
          {filtered.map((item) => {
            const Icon = getCategoryIcon(item.category);
            return (
              <div
                key={item.id}
                onClick={() => {
                  markNotificationAsRead && markNotificationAsRead(item.id);
                  const target = resolveAdminNotificationRoute(item);
                  if (onNavigate) {
                    onNavigate(target);
                  } else {
                    window.history.pushState(null, '', target);
                    window.dispatchEvent(new PopStateEvent('popstate'));
                  }
                }}
                className={`p-4 flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                  item.read ? 'bg-white hover:bg-[#f9fcfb]' : 'bg-[#f5faf8] hover:bg-[#edf7f4]'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      item.read
                        ? 'bg-[#f0f4f6] text-[#628097]'
                        : 'bg-[#d8f8ee] text-[#05695c]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>

                  <div>
                    <h3 className="text-xs font-bold text-[#092a32] flex items-center gap-2">
                      <span>{item.title}</span>
                      {!item.read && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#087f6d] shrink-0" />
                      )}
                    </h3>
                    <p className="text-xs text-[#466b82] mt-1 leading-relaxed">
                      {item.message}
                    </p>
                    <span className="text-[10px] text-[#8ea4b2] mt-1.5 block">
                      {item.date}
                    </span>
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      markNotificationAsRead && markNotificationAsRead(item.id);
                    }}
                    className="text-xs text-[#628097] hover:text-[#087f6d] px-2 py-1 rounded"
                    title={item.read ? 'Mark unread' : 'Mark as read'}
                  >
                    <Check className={`w-4 h-4 ${item.read ? 'text-[#a3b8c2]' : 'text-[#087f6d]'}`} />
                  </button>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="py-12 text-center text-[#628097]">
              <CheckCircle className="w-8 h-8 text-[#087f6d] mx-auto mb-2 opacity-50" />
              <p className="font-bold text-sm text-[#092a32]">You're all caught up</p>
              <p className="text-xs mt-1">
                New updates in your enabled categories will appear here.
              </p>
            </div>
          )}
        </div>
      </Card>

      <p className="text-[11px] text-[#628097] leading-relaxed">
        Reading an update does not approve a request. Pending updates leave the inbox when resolved. Read status stays in this workspace until you reload or sign out.
      </p>
    </PageContainer>
  );
};

export default Notifications;
