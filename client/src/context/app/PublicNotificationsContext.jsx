import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuthContext } from '@/context/auth/AuthContext';
import { BACKEND_URL } from '@/services/adminSync';

const PublicNotificationsContext = createContext(null);
const loadingFeed = { items: [], status: 'loading' };

async function loadFeed(path, options) {
  const response = await fetch(`${BACKEND_URL}/notifications${path}`, { cache: 'no-store', ...options });
  if (!response.ok) throw new Error('Unable to load notifications.');
  return (await response.json()).data;
}

function savedReads(key) {
  try {
    const ids = JSON.parse(localStorage.getItem(key) || '[]');
    return new Set(Array.isArray(ids) ? ids : []);
  } catch {
    return new Set();
  }
}

export function PublicNotificationsProvider({ children }) {
  const { user } = useAuthContext();
  const accountId = user?.id == null ? '' : String(user.id);
  const readKey = `hrms-public-notification-reads:v1:${accountId || 'visitor'}`;
  const storedReads = useMemo(() => savedReads(readKey), [readKey]);
  const [reads, setReads] = useState(null);
  const read = reads?.key === readKey ? reads.ids : storedReads;
  const [announcements, setAnnouncements] = useState(loadingFeed);
  const [mine, setMine] = useState(null);
  const applicationUpdates = mine?.accountId === accountId ? mine : loadingFeed;
  const request = useRef(null);

  const refresh = useCallback(() => {
    request.current?.abort();
    request.current = new AbortController();
    const { signal } = request.current;

    loadFeed('', { signal, credentials: 'omit' }).then((data) => {
      if (!signal.aborted) setAnnouncements({ items: data.filter((item) => item.kind === 'announcement'), status: 'ready' });
    }).catch(() => {
      if (!signal.aborted) setAnnouncements({ items: [], status: 'error' });
    });

    if (!accountId) return;
    loadFeed('/mine', { signal, credentials: 'include' }).then((data) => {
      if (data?.accountId !== accountId) throw new Error('Applicant session changed.');
      if (!signal.aborted) setMine({ accountId, items: data.notifications.filter((item) => item.kind === 'application'), status: 'ready' });
    }).catch(() => {
      if (!signal.aborted) setMine({ accountId, items: [], status: 'error' });
    });
  }, [accountId]);

  useEffect(() => {
    refresh();
    const refreshIfVisible = () => { if (!document.hidden) refresh(); };
    const timer = window.setInterval(refreshIfVisible, 30000);
    window.addEventListener('focus', refreshIfVisible);
    document.addEventListener('visibilitychange', refreshIfVisible);
    return () => {
      request.current?.abort();
      window.clearInterval(timer);
      window.removeEventListener('focus', refreshIfVisible);
      document.removeEventListener('visibilitychange', refreshIfVisible);
    };
  }, [refresh]);

  useEffect(() => {
    const syncReads = (event) => {
      if (event.key === readKey || event.key === null) setReads({ key: readKey, ids: savedReads(readKey) });
    };
    window.addEventListener('storage', syncReads);
    return () => window.removeEventListener('storage', syncReads);
  }, [readKey]);

  const notifications = [...announcements.items, ...(accountId ? applicationUpdates.items : [])];
  const unreadCount = notifications.filter(({ id }) => !read.has(id)).length;
  const markRead = (ids) => {
    const next = new Set([...savedReads(readKey), ...read, ...ids]);
    setReads({ key: readKey, ids: next });
    try { localStorage.setItem(readKey, JSON.stringify([...next])); } catch { /* Keep the read state for this visit. */ }
  };

  return (
    <PublicNotificationsContext.Provider value={{
      announcements, applicationUpdates, unreadCount, read, refresh, markRead,
      markAllRead: () => markRead(notifications.map(({ id }) => id)),
    }}>
      {children}
    </PublicNotificationsContext.Provider>
  );
}

export function usePublicNotifications() {
  return useContext(PublicNotificationsContext);
}
