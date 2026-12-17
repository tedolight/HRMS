import { create } from 'zustand'
import { API_BASE_URL, USE_DEMO_API } from '../config/api.js'

const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'October Payroll Generated',
    message: 'Your payslip for October 2026 has been generated and forwarded to finance.',
    date: '2026-10-31',
    read: false,
    type: 'payroll',
  },
  {
    id: 'notif-2',
    title: 'Annual Leave Approved',
    message: 'Your 30-day annual leave request has been approved by the HR department.',
    date: '2026-10-28',
    read: true,
    type: 'leave',
  },
  {
    id: 'notif-3',
    title: 'Service Excellence Award',
    message: 'Congratulations on receiving the Service Excellence Recognition for Q3.',
    date: '2026-11-18',
    read: false,
    type: 'reward',
  },
]
const defaultNotifications = USE_DEMO_API ? INITIAL_NOTIFICATIONS : []

export const useEmployeeStore = create((set, get) => ({
  user: null,
  phase: 'loading',
  sessionError: '',
  securityBusy: false,
  passwordDirty: false,
  notice: '',
  profileBusy: false,
  profileDirty: false,
  attendanceBusy: false,
  leaveBusy: false,
  leaveDirty: false,
  reportBusy: false,
  reportDirty: false,
  notifications: defaultNotifications,
  searchQuery: '',
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  signOut: () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('hrms_employee_token')
      window.localStorage.removeItem('hrms_employee_id')
    }
    fetch(`${API_BASE_URL}/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => {})
    set({ user: null, notifications: defaultNotifications })
  },
  setReportBusy: (reportBusy) => set({ reportBusy }),
  setReportDirty: (reportDirty) => set({ reportDirty }),
  setLeaveBusy: (leaveBusy) => set({ leaveBusy }),
  setLeaveDirty: (leaveDirty) => set({ leaveDirty }),
  setAttendanceBusy: (attendanceBusy) => set({ attendanceBusy }),
  setProfileBusy: (profileBusy) => set({ profileBusy }),
  setProfileDirty: (profileDirty) => set({ profileDirty }),
  setSecurityBusy: (securityBusy) => set({ securityBusy }),
  setPasswordDirty: (passwordDirty) => set({ passwordDirty }),
  setNotice: (notice) => set({ notice }),
  fetchNotifications: async () => {
    const user = get().user
    if (!user) return
    try {
      const resp = await fetch(`${API_BASE_URL}/notifications`, { credentials: 'include' })
      if (!resp.ok) return
      const data = await resp.json()
      const list = Array.isArray(data) ? data : data?.data
      if (Array.isArray(list) && get().user === user) {
        set({
          notifications: list.map((n) => ({
            ...n,
            date: n.date || (n.createdAt ? String(n.createdAt).slice(0, 10) : ''),
            time: n.time || (n.createdAt ? new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''),
          })),
        })
      }
    } catch {
      // Keep current notifications if backend unreachable
    }
  },
  markNotificationRead: (id) => {
    set((state) => ({
      notifications: (state.notifications || []).map((n) => (n.id === id ? { ...n, read: true } : n)),
    }))
    fetch(`${API_BASE_URL}/notifications/${id}/read`, {
      method: 'PUT',
      credentials: 'include',
    }).catch(() => {})
  },
  markNotificationsRead: () => {
    const unread = (get().notifications || []).filter((n) => !n.read)
    set((state) => ({
      notifications: (state.notifications || []).map((n) => ({ ...n, read: true })),
    }))
    unread.forEach((n) => {
      fetch(`${API_BASE_URL}/notifications/${n.id}/read`, {
        method: 'PUT',
        credentials: 'include',
      }).catch(() => {})
    })
  },
  setUser: (user) => {
    if (typeof window !== 'undefined') {
      if (user?.id) {
        window.localStorage.setItem('hrms_employee_id', String(user.id))
      } else {
        window.localStorage.removeItem('hrms_employee_token')
        window.localStorage.removeItem('hrms_employee_id')
      }
    }
    set((state) => ({
      user,
      phase: 'ready',
      sessionError: '',
      notice: user ? state.notice : '',
      notifications: user?.id === state.user?.id && user?.role === state.user?.role
        ? state.notifications
        : defaultNotifications,
    }))
  },
  setSessionError: (message) => set({ user: null, phase: 'error', sessionError: message }),
  requirePasswordChange: () =>
    set((state) => ({
      user: state.user ? { ...state.user, mustChangePassword: true } : null,
    })),
}))

export default useEmployeeStore
