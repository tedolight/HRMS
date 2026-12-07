import { useState, useEffect, useCallback } from 'react';
import { Bell, ShieldCheck, FileCheck, CheckCircle2, Info, AlertTriangle, Check } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import { useLanguage } from '@/context/app/LanguageContext';
import { BACKEND_URL } from '@/services/adminSync';
import { toast } from 'sonner';

function formatNotifTime(iso) {
  if (!iso) return 'Just now';
  const diff = Math.floor((Date.now() - Date.parse(iso)) / 60000);
  if (Number.isNaN(diff) || diff < 1) return 'Just now';
  if (diff < 60) return `${diff}m ago`;
  const hrs = Math.floor(diff / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function Notifications() {
  const { t } = useLanguage();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    try {
      const resp = await fetch(`${BACKEND_URL}/notifications`);
      if (resp.ok) {
        const json = await resp.json();
        if (Array.isArray(json.data)) {
          setNotifications(json.data);
        }
      }
    } catch {
      // Keep existing list if backend unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const poll = () => {
      if (active) void loadNotifications();
    };
    const initial = window.setTimeout(poll, 0);
    const timer = window.setInterval(poll, 10000);
    const onFocus = () => {
      if (document.visibilityState === 'visible') poll();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    return () => {
      active = false;
      window.clearTimeout(initial);
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [loadNotifications]);

  const markRead = async (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try {
      await fetch(`${BACKEND_URL}/notifications/${id}/read`, { method: 'PUT' });
    } catch {
      // ignore
    }
  };

  const markAllRead = async () => {
    const unread = notifications.filter((n) => !n.read);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    await Promise.allSettled(
      unread.map((n) => fetch(`${BACKEND_URL}/notifications/${n.id}/read`, { method: 'PUT' })),
    );
    toast.success('All notifications marked as read');
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const headerStats = [
    { label: t('notifStatAlerts'), value: String(unreadCount || notifications.length), subtext: t('notifStatTrans'), icon: Bell },
    { label: t('notifStatSecurity'), value: t('newsStatVerified'), subtext: t('notifStatEncrypted'), icon: ShieldCheck },
    { label: t('notifStatAudit'), value: t('notifStatCompliant'), subtext: t('notifStatCivilArchive'), icon: FileCheck },
    { label: t('notifStatFeed'), value: 'Live 24/7', subtext: t('notifStatLiveTelemetry'), icon: Info },
  ];

  return (
    <div className="min-h-screen bg-[#f4faf7] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <PageHeader
          icon={Bell}
          badge={t('notifBadge')}
          title={t('notifPageTitle')}
          description={t('notifPageDesc')}
          breadcrumbs={[
            { label: t('navHome'), href: '/' },
            { label: t('navNews'), href: '/notifications' },
          ]}
          stats={headerStats}
        />

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#dbebe3] shadow-[0_4px_24px_rgba(10,47,36,0.04)] mb-16">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-[#edf5f1]">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-[#0a4738] text-base">
                  {t('notifTransFeed')}
                </h3>
                <p className="text-xs text-[#516d63]">
                  {t('notifAllAuth')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-[#e6f7f1] text-[#0d6b52] hover:bg-[#d2f0e6] transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  Mark all read
                </button>
              )}
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#f4faf7] text-[#0d6b52] border border-[#dbebe3]">
                {notifications.length} {t('notifRecentUpdates')}
              </span>
            </div>
          </div>

          {loading ? (
            <div className="py-10 text-center text-xs text-[#7c988e]">Loading live notifications…</div>
          ) : notifications.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#7c988e]">No official notifications at this time.</div>
          ) : (
            <div className="divide-y divide-[#edf5f1]">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => !n.read && markRead(n.id)}
                  className={`py-5 first:pt-0 flex items-start gap-4 hover:bg-[#f9fcfa] p-3 rounded-2xl transition-colors cursor-pointer ${
                    !n.read ? 'bg-[#f4faf7]/70' : ''
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center shrink-0 mt-0.5">
                    {n.type === 'success' || n.type === 'recruitment' ? (
                      <CheckCircle2 className="w-4 h-4 text-[#00b887]" />
                    ) : n.type === 'warning' ? (
                      <AlertTriangle className="w-4 h-4 text-[#d97706]" />
                    ) : (
                      <Info className="w-4 h-4 text-[#0284c7]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <h4 className="text-sm font-bold text-[#0a4738] truncate">{t(n.title)}</h4>
                        {!n.read && <span className="w-2 h-2 rounded-full bg-[#00b887] shrink-0" />}
                      </div>
                      <span className="text-[11px] font-medium text-[#7c988e] shrink-0">
                        {formatNotifTime(n.timestamp || n.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-[#516d63] mt-1.5 leading-relaxed">{n.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
