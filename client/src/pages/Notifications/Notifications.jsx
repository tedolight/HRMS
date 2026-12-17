import { Link } from 'react-router-dom';
import { Bell, Briefcase, Check, Megaphone } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import { useLanguage } from '@/context/app/LanguageContext';
import { useAuthContext } from '@/context/auth/AuthContext';
import { usePublicNotifications } from '@/context/app/PublicNotificationsContext';

function NotificationList({ heading, title, icon: Icon, feed, empty }) {
  const { lang, t } = useLanguage();
  const { read, markRead, refresh } = usePublicNotifications();
  const dateLabel = new Intl.DateTimeFormat(lang === 'am' ? 'am-ET' : 'en-GB', {
    dateStyle: 'medium', timeZone: 'Africa/Addis_Ababa',
  });
  const entries = [...feed.items].sort((a, b) => (Date.parse(b.timestamp) || 0) - (Date.parse(a.timestamp) || 0));

  return (
    <section aria-labelledby={heading} className="rounded-2xl border border-[#dbebe3] bg-white p-5 sm:p-6 shadow-sm">
      <h2 id={heading} className="mb-3 flex items-center gap-2 text-base font-bold text-[#0a4738]">
        <Icon className="size-5 text-[#0d6b52]" aria-hidden="true" /> {title}
      </h2>
      {feed.status === 'loading' ? (
        <p role="status" className="text-sm text-[#516d63]">{t('notifLoading')}</p>
      ) : feed.status === 'error' ? (
        <div className="flex flex-wrap items-center gap-3 text-sm text-[#516d63]">
          <p role="status">{t('notifUnavailable')}</p>
          <button type="button" onClick={refresh} className="font-semibold text-[#0d6b52] underline">{t('notifTryAgain')}</button>
        </div>
      ) : entries.length === 0 ? (
        <p className="text-sm text-[#516d63]">{empty}</p>
      ) : (
        <ul className="divide-y divide-[#edf5f1]">
          {entries.map((entry) => {
            const isUnread = !read.has(entry.id);
            const date = entry.timestamp && new Date(entry.timestamp);
            return (
              <li key={entry.id} className={`flex flex-wrap items-start gap-x-5 gap-y-2 rounded-xl px-3 py-3 ${isUnread ? 'bg-[#f4faf7]' : ''}`}>
                <div className="min-w-0 flex-[1_1_16rem] [overflow-wrap:anywhere]">
                  <div className="flex items-center gap-2">
                    {isUnread && <span className="size-2 shrink-0 rounded-full bg-[#087f6d]" aria-hidden="true" />}
                    <h3 className="text-sm font-bold text-[#0a4738]">{entry.title}</h3>
                  </div>
                  <p className="mt-1 whitespace-pre-line text-sm text-[#516d63]">{entry.message}</p>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[#516d63]">
                  {date && Number.isFinite(date.getTime()) && <time dateTime={entry.timestamp}>{dateLabel.format(date)}</time>}
                  {isUnread && (
                    <button type="button" onClick={() => markRead([entry.id])} className="font-semibold text-[#0d6b52] hover:underline">
                      {t('notifMarkRead')}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default function Notifications() {
  const { t } = useLanguage();
  const { isAuthenticated } = useAuthContext();
  const { announcements, applicationUpdates, markAllRead, unreadCount } = usePublicNotifications();

  return (
    <div className="min-h-screen bg-[#f4faf7] py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <PageHeader
          icon={Bell}
          title={t('notifPageTitle')}
          description={t('notifPageDesc')}
          breadcrumbs={[{ label: t('navHome'), href: '/' }, { label: t('notificationsTitle') }]}
          actions={unreadCount > 0 && (
            <button type="button" onClick={markAllRead} className="inline-flex items-center gap-1.5 rounded-xl bg-[#e6f7f1] px-3 py-2 text-xs font-bold text-[#0d6b52] hover:bg-[#d2f0e6]">
              <Check className="size-4" aria-hidden="true" /> {t('notifMarkAllRead')}
            </button>
          )}
        />

        <div className="space-y-5">
          <NotificationList heading="public-announcements" title={t('notifAnnouncements')} icon={Megaphone} feed={announcements} empty={t('notifNoAnnouncements')} />
          {isAuthenticated ? (
            <NotificationList heading="application-updates" title={t('notifApplicationUpdates')} icon={Briefcase} feed={applicationUpdates} empty={t('notifNoApplications')} />
          ) : (
            <p className="text-sm text-[#516d63]">
              <Link to="/login" state={{ from: '/notifications' }} className="font-semibold text-[#0d6b52] underline">{t('signIn')}</Link>
              {' '}{t('notifSignInForApplications')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
