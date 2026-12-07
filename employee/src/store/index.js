import { create } from 'zustand'
import { API_BASE_URL } from '../config/api.js'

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
  notifications: [],
  searchQuery: '',
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  signOut: () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('hrms_employee_token')
      window.localStorage.removeItem('hrms_employee_id')
    }
    fetch(`${API_BASE_URL}/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => {})
    set({ user: null })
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
    try {
      const token = typeof window !== 'undefined' ? window.localStorage.getItem('hrms_employee_token') : null
      const resp = await fetch(`${API_BASE_URL}/notifications`, {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      if (!resp.ok) return
      const data = await resp.json()
      const list = Array.isArray(data) ? data : data?.data
      if (Array.isArray(list)) {
        const filtered = list.filter(
          (n) => !n.audience || n.audience === 'ALL' || n.audience === 'EMPLOYEE',
        )
        set({
          notifications: filtered.map((n) => ({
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
    const token = typeof window !== 'undefined' ? window.localStorage.getItem('hrms_employee_token') : null
    fetch(`${API_BASE_URL}/notifications/${id}/read`, {
      method: 'PUT',
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }).catch(() => {})
  },
  markNotificationsRead: () => {
    const unread = (get().notifications || []).filter((n) => !n.read)
    set((state) => ({
      notifications: (state.notifications || []).map((n) => ({ ...n, read: true })),
    }))
    const token = typeof window !== 'undefined' ? window.localStorage.getItem('hrms_employee_token') : null
    unread.forEach((n) => {
      fetch(`${API_BASE_URL}/notifications/${n.id}/read`, {
        method: 'PUT',
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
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
    }))
  },
  setSessionError: (message) => set({ user: null, phase: 'error', sessionError: message }),
  requirePasswordChange: () =>
    set((state) => ({
      user: state.user ? { ...state.user, mustChangePassword: true } : null,
    })),
}))

export default useEmployeeStore
