import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import {
  loadNotifications,
  markNotificationRead,
} from '../services/headDepartmentService.js';

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await loadNotifications();
      setItems(list);
    } catch (err) {
      toast.error(err?.message || 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleMarkRead(notif) {
    setBusyId(notif.id);
    try {
      await markNotificationRead(notif.id);
      setItems((prev) => prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n)));
      toast.success('Notification marked as read.');
    } catch (err) {
      toast.error(err?.message || 'Unable to mark notification as read.');
    } finally {
      setBusyId('');
    }
  }

  function handleOpen(notif) {
    if (!notif.read) {
      void markNotificationRead(notif.id).catch(() => {});
    }
    if (notif.link && notif.link.includes('leave')) {
      navigate('/leave-requests');
    } else {
      navigate('/dashboard');
    }
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center gap-3.5">
        <span className="w-11 h-11 rounded-xl bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center shrink-0">
          <Bell className="w-5 h-5" />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-[#0a4738] tracking-tight">Notifications</h1>
          <p className="text-xs text-[#516d63] mt-0.5">
            Alerts for incoming Team Leader leave requests and system updates.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-[#dbeae5] bg-white shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#516d63]">Loading notifications…</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#516d63]">No notifications yet.</div>
        ) : (
          <div className="divide-y divide-[#eef5f2]">
            {items.map((notif) => (
              <div
                key={notif.id}
                className={`p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  notif.read ? 'bg-white' : 'bg-[#f4fbf8]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {!notif.read && <span className="w-2 h-2 rounded-full bg-[#0d6b52] shrink-0" />}
                    <strong className="text-xs font-semibold text-[#0a4738]">
                      {notif.title || 'Notification'}
                    </strong>
                    <span className="text-[10px] text-[#7c988e]">
                      {notif.date || notif.createdAt?.slice(0, 10) || ''}
                    </span>
                  </div>
                  <p className="text-xs text-[#516d63] mt-1">{notif.message}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {notif.link && (
                    <button
                      type="button"
                      onClick={() => handleOpen(notif)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0d6b52] text-white text-[11px] font-semibold hover:bg-[#0a5742] cursor-pointer"
                    >
                      <span>Open</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  )}
                  {!notif.read && (
                    <button
                      type="button"
                      disabled={busyId === notif.id}
                      onClick={() => handleMarkRead(notif)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#dbeae5] bg-white text-[#43685b] text-[11px] font-semibold hover:bg-[#f2f9f6] disabled:opacity-50 cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Mark read</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
