import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const ADMIN_API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/admin`
  : 'http://localhost:3000/api/admin';

function getAdminHeaders(extra = {}) {
  const token =
    typeof window !== 'undefined'
      ? window.localStorage.getItem('hrms_admin_token') || window.sessionStorage.getItem('hrms_admin_token')
      : null;
  return {
    ...extra,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function syncAdminApi(path, method = 'POST', body = undefined) {
  if (typeof fetch === 'undefined') return Promise.resolve(null);
  return fetch(`${ADMIN_API_BASE}${path}`, {
    method,
    headers: getAdminHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  }).catch(() => null);
}

async function requestAdminApi(path, method = 'POST', body = undefined) {
  if (typeof fetch === 'undefined') {
    throw new Error('Network client is unavailable.');
  }
  const res = await fetch(`${ADMIN_API_BASE}${path}`, {
    method,
    headers: getAdminHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => null);
  if (res.status === 401 && typeof window !== 'undefined') {
    window.localStorage.removeItem('hrms_admin_token');
    window.sessionStorage.removeItem('hrms_admin_token');
    throw new Error(json?.message || 'Your admin session expired. Please sign in again.');
  }
  if (!res.ok || json?.success === false) {
    const firstFieldError = Array.isArray(json?.errors) ? json.errors[0]?.msg : '';
    throw new Error(firstFieldError || json?.message || `Request failed (${res.status})`);
  }
  return json?.data;
}

const initialLeaveSettings = {
  defaultEntitlement: 90,
  maxBalance: 90,
  dayCounting: 'calendar',
  noticeDays: 0,
  requireRejectionReason: true,
};

export const useAdminStore = create(
  persist(
    (set, get) => ({
      adminUser: null,
      setAdminUser: (adminUser) => set({
        adminUser: adminUser ? { ...adminUser, role: adminUser.role === 'Super Admin' ? 'HR Admin' : (adminUser.role || 'HR Admin') } : adminUser,
      }),

      departments: [],
      departmentChanges: [],
      addDepartment: (dept) => {
        const created = { ...dept, id: dept.id || `dept-${Date.now()}`, employeesCount: 0 };
        const change = {
          id: `chg-${Date.now()}`,
          title: `Created ${created.name}`,
          description: `Code ${created.code || 'N/A'} added to organization structure.`,
          timestamp: new Date().toISOString(),
        };
        set((state) => ({
          departments: [...state.departments, created],
          departmentChanges: [change, ...(state.departmentChanges || [])].slice(0, 15),
        }));
        syncAdminApi('/departments', 'POST', created);
      },
      updateDepartment: (id, updated) => {
        const prev = (get().departments || []).find((d) => String(d.id) === String(id));
        const change = {
          id: `chg-${Date.now()}`,
          title: `Updated ${updated.name || prev?.name || 'Department'}`,
          description: updated.headId && updated.headId !== prev?.headId
            ? 'Department details and leadership updated.'
            : 'Department profile or status updated.',
          timestamp: new Date().toISOString(),
        };
        set((state) => ({
          departments: state.departments.map((d) => (d.id === id ? { ...d, ...updated } : d)),
          departmentChanges: [change, ...(state.departmentChanges || [])].slice(0, 15),
        }));
        syncAdminApi(`/departments/${id}`, 'PUT', updated);
      },
      deleteDepartment: (id) => {
        const prev = (get().departments || []).find((d) => String(d.id) === String(id));
        const change = {
          id: `chg-${Date.now()}`,
          title: `Removed ${prev?.name || 'Department'}`,
          description: 'Department removed from active directory.',
          timestamp: new Date().toISOString(),
        };
        set((state) => ({
          departments: state.departments.filter((d) => d.id !== id),
          departmentChanges: [change, ...(state.departmentChanges || [])].slice(0, 15),
        }));
        syncAdminApi(`/departments/${id}`, 'DELETE');
      },

      employees: [],
      addEmployee: async (emp) => {
        const saved = await requestAdminApi('/employees', 'POST', emp);
        const record = saved || { ...emp, id: emp.id || emp.serialNumber };
        const change = record.department
          ? {
              id: `chg-${Date.now()}`,
              title: `Assigned ${record.name || `${record.firstName || ''} ${record.lastName || ''}`.trim()}`,
              description: `Joined ${record.department}.`,
              timestamp: new Date().toISOString(),
            }
          : null;
        set((state) => ({
          employees: [record, ...state.employees.filter((e) => String(e.id) !== String(record.id))],
          departmentChanges: change
            ? [change, ...(state.departmentChanges || [])].slice(0, 15)
            : state.departmentChanges || [],
        }));
        get().hydrateFromBackend?.();
        return record;
      },
      updateEmployee: async (id, updated) => {
        const prev = (get().employees || []).find(
          (e) => String(e.id) === String(id) || String(e.serialNumber) === String(id)
        );
        const saved = await requestAdminApi(`/employees/${encodeURIComponent(id)}`, 'PUT', updated);
        const merged = saved || { ...(prev || {}), ...updated };
        const deptChanged = merged.department && prev && merged.department !== prev.department;
        const change = deptChanged
          ? {
              id: `chg-${Date.now()}`,
              title: `Transferred ${prev.name || `${prev.firstName || ''} ${prev.lastName || ''}`.trim()}`,
              description: `${prev.department || 'Unassigned'} → ${merged.department}`,
              timestamp: new Date().toISOString(),
            }
          : null;
        set((state) => ({
          employees: state.employees.map((e) =>
            String(e.id) === String(id) || String(e.serialNumber) === String(id) ? { ...e, ...merged } : e
          ),
          departmentChanges: change
            ? [change, ...(state.departmentChanges || [])].slice(0, 15)
            : state.departmentChanges || [],
        }));
        get().hydrateFromBackend?.();
        return merged;
      },
      deleteEmployee: async (id) => {
        await requestAdminApi(`/employees/${encodeURIComponent(id)}`, 'DELETE');
        set((state) => ({
          employees: state.employees.filter(
            (e) => String(e.id) !== String(id) && String(e.serialNumber) !== String(id)
          ),
        }));
        get().hydrateFromBackend?.();
      },

      grades: [],
      addGrade: (grade) => {
        const created = { ...grade, id: `GR-${Date.now()}`, staffCount: 0 };
        set((state) => ({ grades: [...state.grades, created] }));
        syncAdminApi('/grades', 'POST', created);
      },
      deleteGrade: (id) => {
        set((state) => ({ grades: state.grades.filter((g) => g.id !== id) }));
        syncAdminApi(`/grades/${id}`, 'DELETE');
      },

      careerMilestones: [],
      addCareerMilestone: (cm) => {
        set((state) => ({ careerMilestones: [cm, ...state.careerMilestones] }));
        syncAdminApi('/growth/career', 'POST', cm);
      },

      rewards: [],
      addReward: (rew) => {
        set((state) => ({ rewards: [rew, ...state.rewards] }));
        syncAdminApi('/growth/rewards', 'POST', rew);
      },
      deleteReward: (id) => {
        set((state) => ({ rewards: state.rewards.filter((r) => r.id !== id) }));
        syncAdminApi(`/growth/rewards/${id}`, 'DELETE');
      },

      disciplinaryActions: [],
      addDisciplinaryAction: (action) => {
        set((state) => ({ disciplinaryActions: [action, ...state.disciplinaryActions] }));
        syncAdminApi('/growth/discipline', 'POST', action);
      },
      deleteDisciplinaryAction: (id) => {
        set((state) => ({ disciplinaryActions: state.disciplinaryActions.filter((d) => d.id !== id) }));
        syncAdminApi(`/growth/discipline/${id}`, 'DELETE');
      },

      announcements: [],
      addAnnouncement: (ann) => {
        set((state) => ({ announcements: [ann, ...state.announcements] }));
        syncAdminApi('/communications/announcements', 'POST', {
          title: ann.title,
          content: ann.message || ann.content || '',
          category: ann.category || 'Announcement',
          targetAudience: ann.audience === 'All Staff' ? 'ALL' : (ann.audience || 'ALL'),
          postedBy: ann.author || ann.postedBy || 'HR Management',
          date: ann.date,
        });
      },
      deleteAnnouncement: (id) => {
        set((state) => ({ announcements: state.announcements.filter((a) => a.id !== id) }));
        syncAdminApi(`/communications/announcements/${id}`, 'DELETE');
      },

      reports: [],
      documents: [],
      addDocument: (doc) => {
        set((state) => ({ documents: [doc, ...state.documents] }));
        syncAdminApi('/communications/documents', 'POST', doc);
      },
      deleteDocument: (id) => {
        set((state) => ({ documents: state.documents.filter((d) => d.id !== id) }));
        syncAdminApi(`/communications/documents/${id}`, 'DELETE');
      },

      services: [],
      addService: (srv) => {
        set((state) => ({ services: [srv, ...state.services] }));
        syncAdminApi('/communications/services', 'POST', srv);
      },
      deleteService: (id) => {
        set((state) => ({ services: state.services.filter((s) => s.id !== id) }));
        syncAdminApi(`/communications/services/${id}`, 'DELETE');
      },

      leaveSettings: initialLeaveSettings,
      leaveRequests: [],
      leaveBalances: [],
      addLeaveRequest: (leave) => {
        const created = { ...leave, id: `LV-${Math.floor(100 + Math.random() * 900)}` };
        set((state) => ({ leaveRequests: [created, ...state.leaveRequests] }));
        syncAdminApi('/leave/requests', 'POST', created);
      },
      updateLeaveStatus: async (id, status, notes = '') => {
        const saved = await requestAdminApi(`/leave/requests/${encodeURIComponent(id)}/status`, 'PATCH', {
          status,
          notes,
          decisionReason: notes,
        });
        set((state) => ({
          leaveRequests: state.leaveRequests.map((l) =>
            String(l.id) === String(id)
              ? { ...l, ...(saved || {}), status, reviewNotes: notes, decisionReason: notes }
              : l
          ),
        }));
        get().hydrateFromBackend?.();
        return saved;
      },
      recordAttendance: async (payload) => {
        const saved = await requestAdminApi('/attendance/check-in', 'POST', payload);
        if (saved) {
          set((state) => ({
            attendanceRecords: [
              saved,
              ...(state.attendanceRecords || []).filter(
                (r) => !(String(r.employeeId) === String(saved.employeeId) && r.date === saved.date)
              ),
            ],
          }));
        }
        get().hydrateFromBackend?.();
        return saved;
      },
      updateLeaveSettings: (newSettings) => {
        set((state) => ({ leaveSettings: { ...state.leaveSettings, ...newSettings } }));
        syncAdminApi('/leave/settings', 'PUT', newSettings);
      },
      updateLeaveEntitlement: (employeeId, accrued, reason = '') => set((state) => ({
        leaveBalances: state.leaveBalances.map((b) => b.employeeId === employeeId ? { ...b, accrued: Number(accrued), remaining: Number(accrued) - b.used, reason } : b)
      })),

      attendanceRecords: [],

      payroll: [],

      payrollRecords: [],

      payrollRuns: [],

      generatePayrollRun: (month) => {
        set((state) => {
          const rows = (state.employees || []).map((emp) => {
            const gross = Number(emp.salary || emp.basicSalary || 18000);
            const tax = Math.round(gross * 0.2);
            const pen = Math.round(gross * 0.07);
            const empPen = Math.round(gross * 0.11);
            return {
              employeeId: emp.id,
              employeeName: emp.name || `${emp.firstName} ${emp.lastName}`,
              department: emp.department,
              gross,
              incomeTax: tax,
              pension: pen,
              employerPension: empPen,
              otherDeductions: 0,
              net: gross - tax - pen,
              deductionItems: [],
            };
          });
          const newRun = {
            id: `PR-${month}`,
            month,
            status: 'GENERATED',
            generatedAt: new Date().toISOString(),
            forwardedAt: null,
            preparedBy: state.adminUser?.name || 'Besufekad Ermias',
            policy: { pensionRate: 7, employerPensionRate: 11 },
            rows,
          };
          const existing = (state.payrollRuns || []).filter((r) => r.month !== month);
          return { payrollRuns: [newRun, ...existing] };
        });
        syncAdminApi('/payroll/generate', 'POST', { month });
      },

      deductions: [],

      processPayrollItem: (id) => set((state) => {
        const updater = (list) => (list || []).map((p) => p.id === id ? { ...p, status: 'processed' } : p);
        return {
          payroll: updater(state.payroll),
          payrollRecords: updater(state.payrollRecords),
        };
      }),

      addDeduction: (ded) => set((state) => ({
        deductions: [{ ...ded, id: ded.id || `DED-${String((state.deductions || []).length + 1).padStart(2, '0')}` }, ...(state.deductions || [])],
      })),

      deleteDeduction: (id) => set((state) => ({
        deductions: (state.deductions || []).filter((d) => d.id !== id),
      })),

      jobs: [],

      addJob: (job) => {
        const created = {
          ...job,
          id: job.id || `JOB-${String(get().jobs.length + 1).padStart(3, '0')}`,
          status: job.status || 'OPEN',
          applicantCount: 0,
        };
        set((state) => ({ jobs: [created, ...state.jobs] }));
        syncAdminApi('/recruitment/jobs', 'POST', created);
      },

      updateJob: (id, updated) => {
        set((state) => ({
          jobs: state.jobs.map((j) => (j.id === id ? { ...j, ...updated } : j)),
        }));
        const fullJob = get().jobs.find((j) => j.id === id) || { id, ...updated };
        syncAdminApi('/recruitment/jobs', 'POST', fullJob);
      },

      toggleJobStatus: (id) => {
        set((state) => ({
          jobs: state.jobs.map((j) => (j.id === id ? { ...j, status: j.status === 'OPEN' ? 'CLOSED' : 'OPEN' } : j)),
        }));
        syncAdminApi(`/recruitment/jobs/${id}/status`, 'PATCH');
      },

      deleteJob: (id) => {
        set((state) => ({
          jobs: state.jobs.filter((j) => j.id !== id),
        }));
        syncAdminApi(`/recruitment/jobs/${id}`, 'DELETE');
      },

      applicants: [],

      updateApplicantStage: (id, stage, status) => {
        set((state) => ({
          applicants: state.applicants.map((app) => (app.id === id ? { ...app, stage: stage || app.stage, status: status || app.status } : app)),
        }));
        syncAdminApi(`/recruitment/applications/${id}/decision`, 'PATCH', { stage, status });
      },

      notifications: [],

      markNotificationAsRead: (id) => {
        set((state) => ({
          notifications: (state.notifications || []).map((n) => (n.id === id ? { ...n, read: true } : n)),
        }));
        syncAdminApi(`/notifications/${id}/read`, 'PUT');
      },

      markAllNotificationsAsRead: () => {
        set((state) => ({
          notifications: (state.notifications || []).map((n) => ({ ...n, read: true })),
        }));
        syncAdminApi('/notifications/mark-all-read', 'PUT');
      },

      deleteNotification: (id) => {
        set((state) => ({
          notifications: (state.notifications || []).filter((n) => n.id !== id),
        }));
        syncAdminApi(`/notifications/${id}`, 'DELETE');
      },

      settings: {
        organizationName: 'Hadiya Science And Technology',
        contactEmail: 'contact@hadiya.gov.et',
        workHoursPerDay: 8,
        standardCheckInTime: '08:30',
        standardCheckOutTime: '17:00',
        lateGracePeriodMinutes: 15,
        currencySymbol: 'ETB',
        enableEmailAlerts: true,
        enableSmsAlerts: false,
      },
      updateSettings: (newSettings) => {
        set((state) => ({ settings: { ...state.settings, ...newSettings } }));
        syncAdminApi('/settings', 'PUT', newSettings);
      },

      hydrateFromBackend: async () => {
        if (typeof fetch === 'undefined') return;
        const token =
          typeof window !== 'undefined'
            ? window.localStorage.getItem('hrms_admin_token') || window.sessionStorage.getItem('hrms_admin_token')
            : null;
        if (!token) return;
        const authFetch = (url) =>
          fetch(url, { credentials: 'include', headers: getAdminHeaders() });
        try {
          const [
            deptRes,
            empRes,
            leaveRes,
            jobRes,
            appRes,
            annRes,
            docRes,
            srvRes,
            repRes,
            notifRes,
            gradeRes,
            leaveSetRes,
            rewRes,
            disRes,
            carRes,
            setRes,
            attRes,
            payRes,
          ] = await Promise.allSettled([
            authFetch(`${ADMIN_API_BASE}/departments`),
            authFetch(`${ADMIN_API_BASE}/employees`),
            authFetch(`${ADMIN_API_BASE}/leave/requests`),
            authFetch(`${ADMIN_API_BASE}/recruitment/jobs`),
            authFetch(`${ADMIN_API_BASE}/recruitment/applications`),
            authFetch(`${ADMIN_API_BASE}/communications/announcements`),
            authFetch(`${ADMIN_API_BASE}/communications/documents`),
            authFetch(`${ADMIN_API_BASE}/communications/services`),
            authFetch(`${ADMIN_API_BASE}/communications/reports`),
            authFetch(`${ADMIN_API_BASE}/notifications`),
            authFetch(`${ADMIN_API_BASE}/grades`),
            authFetch(`${ADMIN_API_BASE}/leave/settings`),
            authFetch(`${ADMIN_API_BASE}/growth/rewards`),
            authFetch(`${ADMIN_API_BASE}/growth/discipline`),
            authFetch(`${ADMIN_API_BASE}/growth/career`),
            authFetch(`${ADMIN_API_BASE}/settings`),
            authFetch(`${ADMIN_API_BASE}/attendance/logs`),
            authFetch(`${ADMIN_API_BASE}/payroll/runs`),
          ]);

          if (deptRes.status === 'fulfilled' && deptRes.value.status === 401) {
            window.localStorage.removeItem('hrms_admin_token');
            set({ adminUser: null });
            return;
          }

          const updates = {};
          if (deptRes.status === 'fulfilled' && deptRes.value.ok) {
            const j = await deptRes.value.json();
            if (Array.isArray(j.data)) updates.departments = j.data;
          }
          if (empRes.status === 'fulfilled' && empRes.value.ok) {
            const j = await empRes.value.json();
            if (Array.isArray(j.data?.employees)) updates.employees = j.data.employees;
          }
          if (leaveRes.status === 'fulfilled' && leaveRes.value.ok) {
            const j = await leaveRes.value.json();
            if (Array.isArray(j.data?.requests)) updates.leaveRequests = j.data.requests;
          }
          if (jobRes.status === 'fulfilled' && jobRes.value.ok) {
            const j = await jobRes.value.json();
            if (Array.isArray(j.data?.jobs)) updates.jobs = j.data.jobs;
          }
          if (appRes.status === 'fulfilled' && appRes.value.ok) {
            const j = await appRes.value.json();
            if (Array.isArray(j.data?.applications)) updates.applicants = j.data.applications;
          }
          if (annRes.status === 'fulfilled' && annRes.value.ok) {
            const j = await annRes.value.json();
            if (Array.isArray(j.data)) {
              updates.announcements = j.data.map((a) => ({
                ...a,
                message: a.message || a.content || '',
                author: a.author || a.postedBy || 'HR Management',
                audience: a.audience || (a.targetAudience === 'ALL' ? 'All Staff' : a.targetAudience) || 'All Staff',
              }));
            }
          }
          if (docRes.status === 'fulfilled' && docRes.value.ok) {
            const j = await docRes.value.json();
            if (Array.isArray(j.data)) updates.documents = j.data;
          }
          if (srvRes.status === 'fulfilled' && srvRes.value.ok) {
            const j = await srvRes.value.json();
            if (Array.isArray(j.data)) updates.services = j.data;
          }
          if (repRes.status === 'fulfilled' && repRes.value.ok) {
            const j = await repRes.value.json();
            if (Array.isArray(j.data)) updates.reports = j.data;
          }
          if (notifRes.status === 'fulfilled' && notifRes.value.ok) {
            const j = await notifRes.value.json();
            if (Array.isArray(j.data)) {
              updates.notifications = j.data.map((n) => ({
                ...n,
                timestamp: n.timestamp || n.createdAt || new Date().toISOString(),
                category: n.category || (n.type ? n.type.toUpperCase() : 'SYSTEM'),
                date: n.date || (n.createdAt ? String(n.createdAt).slice(0, 16).replace('T', ' ') : ''),
              }));
            }
          }
          if (gradeRes.status === 'fulfilled' && gradeRes.value.ok) {
            const j = await gradeRes.value.json();
            if (Array.isArray(j.data)) updates.grades = j.data;
          }
          if (leaveSetRes.status === 'fulfilled' && leaveSetRes.value.ok) {
            const j = await leaveSetRes.value.json();
            if (j.data && typeof j.data === 'object') updates.leaveSettings = { ...get().leaveSettings, ...j.data };
          }
          if (rewRes.status === 'fulfilled' && rewRes.value.ok) {
            const j = await rewRes.value.json();
            if (Array.isArray(j.data)) updates.rewards = j.data;
          }
          if (disRes.status === 'fulfilled' && disRes.value.ok) {
            const j = await disRes.value.json();
            if (Array.isArray(j.data)) updates.disciplinaryActions = j.data;
          }
          if (carRes.status === 'fulfilled' && carRes.value.ok) {
            const j = await carRes.value.json();
            if (Array.isArray(j.data)) updates.careerMilestones = j.data;
          }
          if (setRes.status === 'fulfilled' && setRes.value.ok) {
            const j = await setRes.value.json();
            if (j.data && typeof j.data === 'object') updates.settings = { ...get().settings, ...j.data };
          }
          if (attRes.status === 'fulfilled' && attRes.value.ok) {
            const j = await attRes.value.json();
            if (Array.isArray(j.data?.logs)) updates.attendanceRecords = j.data.logs;
          }
          if (payRes.status === 'fulfilled' && payRes.value.ok) {
            const j = await payRes.value.json();
            if (Array.isArray(j.data)) updates.payrollRuns = j.data;
          }

          if (Object.keys(updates).length > 0) {
            set(updates);
          }
        } catch {
          // Keep persisted local state if backend is temporarily unreachable
        }
      },
    }),
    {
      name: 'hrms-admin-storage-v10',
      partialize: (state) => ({
        adminUser: state.adminUser,
        settings: state.settings,
        leaveSettings: state.leaveSettings,
      }),
    }
  )
);

export default useAdminStore;
