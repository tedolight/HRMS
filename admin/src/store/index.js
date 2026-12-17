import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../services/api/api';

// These lists are loaded from MariaDB after sign-in.
const serverLists = [
  'departments', 'employees', 'grades', 'careerMilestones', 'rewards', 'disciplinaryActions',
  'announcements', 'reports', 'documents', 'services', 'leaveRequests', 'attendanceRecords',
  'payrollRuns', 'jobs', 'applicants', 'notifications',
];

let hydratingUser;
const refreshedStatus = (previous, received) => {
  if (received) return 'ready';
  return ['ready', 'stale'].includes(previous) ? 'stale' : 'unavailable';
};

const ADMIN_API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/admin`
  : 'http://localhost:3000/api/admin';

function syncAdminApi(path, method = 'POST', body = undefined) {
  if (typeof fetch === 'undefined') return Promise.resolve(null);
  return fetch(`${ADMIN_API_BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  }).catch(() => null);
}

function applyWorkforceChanges(employees, departments, changes) {
  if (!changes) return { employees, departments };
  const employeeChanges = new Map(changes.employees.map(({ id, ...fields }) => [String(id), fields]));
  const heads = new Map(changes.departments.map(({ id, headId }) => [String(id), headId]));
  return {
    employees: employeeChanges.size ? employees.map((employee) => {
      const fields = employeeChanges.get(String(employee.id));
      return fields ? { ...employee, ...fields } : employee;
    }) : employees,
    departments: heads.size ? departments.map((department) => {
      const id = String(department.id);
      return heads.has(id) ? { ...department, headId: heads.get(id) } : department;
    }) : departments,
  };
}

const initialLeaveSettings = {
  defaultEntitlement: 90,
  maxBalance: 90,
  dayCounting: 'calendar',
  noticeDays: 0,
  requireRejectionReason: true,
};

const initialLeaveBalances = [
  { employeeId: "5601", yearStart: "2026-09-11", accrued: 90, used: 7, remaining: 83 },
  { employeeId: "Epy123", yearStart: "2026-09-11", accrued: 90, used: 0, remaining: 90 },
  { employeeId: "T2323", yearStart: "2026-09-11", accrued: 90, used: 30, remaining: 60 },
  { employeeId: "2121", yearStart: "2026-09-11", accrued: 90, used: 0, remaining: 90 },
  { employeeId: "HD-IT-001", yearStart: "2026-09-11", accrued: 90, used: 0, remaining: 90 },
];

export const useAdminStore = create(
  persist(
    (set, get) => ({
      adminUser: null,
      dashboardStatus: 'loading',
      payrollStatus: 'loading',
      setAdminUser: (adminUser) => set((state) => state.adminUser?.id === adminUser?.id
        ? { adminUser }
        : {
          adminUser,
          dashboardStatus: 'loading',
          payrollStatus: 'loading',
          ...Object.fromEntries(serverLists.map((key) => [key, []])),
          gradeStatus: 'loading',
        }),

      departments: [],
      departmentChanges: [],
      addDepartment: async (dept) => {
        const { data: created } = await api.post('/admin/departments', dept);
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
        return created;
      },
      updateDepartment: async (id, changes) => {
        const { data: updated, metadata } = await api.put(`/admin/departments/${encodeURIComponent(id)}`, changes);
        const prev = (get().departments || []).find((d) => String(d.id) === String(id));
        const change = {
          id: `chg-${Date.now()}`,
          title: `Updated ${updated.name || prev?.name || 'Department'}`,
          description: String(updated.headId ?? '') !== String(prev?.headId ?? '')
            ? 'Department details and leadership updated.'
            : 'Department profile or status updated.',
          timestamp: new Date().toISOString(),
        };
        set((state) => ({
          ...applyWorkforceChanges(
            state.employees,
            state.departments.map((d) => (String(d.id) === String(id) ? { ...d, ...updated } : d)),
            metadata?.workforceChanges,
          ),
          departmentChanges: [change, ...(state.departmentChanges || [])].slice(0, 15),
        }));
        return updated;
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
        const { data: created, metadata } = await api.post('/admin/employees', emp);
        const change = created.department
          ? {
              id: `chg-${Date.now()}`,
              title: `Assigned ${created.name || `${created.firstName || ''} ${created.lastName || ''}`.trim()}`,
              description: `Joined ${created.department}.`,
              timestamp: new Date().toISOString(),
            }
          : null;
        set((state) => ({
          ...applyWorkforceChanges([created, ...state.employees], state.departments, metadata?.leadershipChanges),
          departmentChanges: change
            ? [change, ...(state.departmentChanges || [])].slice(0, 15)
            : state.departmentChanges || [],
        }));
        return created;
      },
      updateEmployee: async (id, changes) => {
        const { data: updated, metadata } = await api.put(`/admin/employees/${encodeURIComponent(id)}`, changes);
        const prev = (get().employees || []).find((e) => String(e.id) === String(id));
        const deptChanged = updated.department && prev && updated.department !== prev.department;
        const change = deptChanged
          ? {
              id: `chg-${Date.now()}`,
              title: `Transferred ${prev.name || `${prev.firstName || ''} ${prev.lastName || ''}`.trim()}`,
              description: `${prev.department || 'Unassigned'} → ${updated.department}`,
              timestamp: new Date().toISOString(),
            }
          : null;
        set((state) => ({
          ...applyWorkforceChanges(
            state.employees.map((e) => (String(e.id) === String(id) ? { ...e, ...updated } : e)),
            state.departments,
            metadata?.leadershipChanges,
          ),
          departmentChanges: change
            ? [change, ...(state.departmentChanges || [])].slice(0, 15)
            : state.departmentChanges || [],
        }));
        return updated;
      },
      deleteEmployee: async (id) => {
        await api.delete(`/admin/employees/${encodeURIComponent(id)}`);
        set((state) => ({ employees: state.employees.filter((e) => e.id !== id) }));
      },
      importEmployees: async (employees) => {
        const { data } = await api.post('/admin/employees/import', { employees });
        set((state) => ({ employees: [...data.employees, ...state.employees] }));
        return data.importedCount;
      },

      grades: [],
      gradeStatus: 'loading',
      addGrade: async (grade) => {
        const { data: created } = await api.post('/admin/grades', grade);
        set((state) => ({ grades: [...state.grades, created] }));
      },
      updateGrade: async (id, changes) => {
        const { data: grade } = await api.put(`/admin/grades/${encodeURIComponent(id)}`, changes);
        set((state) => ({ grades: state.grades.map((entry) => String(entry.id) === String(id) ? grade : entry) }));
      },
      deleteGrade: async (id) => {
        await api.delete(`/admin/grades/${encodeURIComponent(id)}`);
        set((state) => ({ grades: state.grades.filter((g) => String(g.id) !== String(id)) }));
      },

      careerMilestones: [],
      addCareerMilestone: async (milestone) => {
        const { data } = await api.post('/admin/growth/career', milestone);
        set((state) => ({ careerMilestones: [data, ...state.careerMilestones] }));
      },
      cancelCareerMilestone: async (id) => {
        const { data } = await api.patch(`/admin/growth/career/${encodeURIComponent(id)}/cancel`);
        set((state) => ({ careerMilestones: state.careerMilestones.map((record) => record.id === id ? data : record) }));
      },

      rewards: [],
      addReward: async (reward) => {
        const { data } = await api.post('/admin/growth/rewards', reward);
        set((state) => ({ rewards: [data, ...state.rewards.filter((record) => record.id !== data.id)] }));
        return data;
      },
      deleteReward: async (id) => {
        await api.delete(`/admin/growth/rewards/${encodeURIComponent(id)}`);
        set((state) => ({ rewards: state.rewards.filter((record) => String(record.id) !== String(id)) }));
      },

      disciplinaryActions: [],
      addDisciplinaryAction: async (action) => {
        const { data } = await api.post('/admin/growth/discipline', action);
        set((state) => ({ disciplinaryActions: [data, ...state.disciplinaryActions.filter((record) => record.id !== data.id)] }));
        return data;
      },
      deleteDisciplinaryAction: async (id) => {
        await api.delete(`/admin/growth/discipline/${encodeURIComponent(id)}`);
        set((state) => ({ disciplinaryActions: state.disciplinaryActions.filter((record) => String(record.id) !== String(id)) }));
      },

      announcements: [],
      addAnnouncement: async (ann) => {
        const { data: created } = await api.post('/admin/communications/announcements', {
          title: ann.title,
          content: ann.message || ann.content || '',
          category: ann.category || 'Announcement',
          targetAudience: ann.audience,
          postedBy: ann.author || ann.postedBy || 'HR Management',
          date: ann.date,
        });
        set((state) => ({ announcements: [{ ...created, audience: created.targetAudience, message: created.content, author: created.postedBy }, ...state.announcements] }));
        return created;
      },
      deleteAnnouncement: async (id) => {
        await api.delete(`/admin/communications/announcements/${encodeURIComponent(id)}`);
        set((state) => ({ announcements: state.announcements.filter((a) => String(a.id) !== String(id)) }));
      },

      reports: [],
      documents: [],
      addDocument: async (doc) => {
        const { data } = await api.post('/admin/communications/documents', doc);
        set((state) => ({ documents: [data, ...state.documents] }));
        return data;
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
      leaveBalances: initialLeaveBalances,
      addLeaveRequest: (leave) => {
        const created = { ...leave, id: `LV-${Math.floor(100 + Math.random() * 900)}` };
        set((state) => ({ leaveRequests: [created, ...state.leaveRequests] }));
        syncAdminApi('/leave/requests', 'POST', created);
      },
      updateLeaveStatus: async (id, status, decisionReason = '') => {
        const { data } = await api.patch(`/admin/leave/requests/${encodeURIComponent(id)}/status`, { status, decisionReason });
        set((state) => ({
          leaveRequests: state.leaveRequests.map((request) => (request.id === id ? data : request)),
        }));
      },
      updateLeaveSettings: (newSettings) => {
        set((state) => ({ leaveSettings: { ...state.leaveSettings, ...newSettings } }));
        syncAdminApi('/leave/settings', 'PUT', newSettings);
      },
      updateLeaveEntitlement: (employeeId, accrued, reason = '') => set((state) => ({
        leaveBalances: state.leaveBalances.map((b) => b.employeeId === employeeId ? { ...b, accrued: Number(accrued), remaining: Number(accrued) - b.used, reason } : b)
      })),

      attendanceRecords: [],

      payroll: [
        { id: 'PAY-8801', employeeId: 'EMP-1001', name: 'Michael Chen', department: 'Database & Cloud Systems', basicSalary: 24500, allowances: 2500, deductions: 2200, netSalary: 24800, status: 'processed', paymentDate: '2026-11-25' },
        { id: 'PAY-8802', employeeId: 'EMP-1002', name: 'Sarah Jenkins', department: 'IT Infrastructure & Operations', basicSalary: 18200, allowances: 1800, deductions: 1600, netSalary: 18400, status: 'processed', paymentDate: '2026-11-25' },
        { id: 'PAY-8803', employeeId: 'EMP-1003', name: 'Abebe Kebede', department: 'Systems Engineering & Security', basicSalary: 22000, allowances: 2000, deductions: 2100, netSalary: 21900, status: 'processed', paymentDate: '2026-11-25' },
      ],

      payrollRecords: [
        { id: 'PAY-8801', employeeId: 'EMP-1001', name: 'Michael Chen', department: 'Database & Cloud Systems', basicSalary: 24500, allowances: 2500, deductions: 2200, netSalary: 24800, status: 'processed', paymentDate: '2026-11-25' },
        { id: 'PAY-8802', employeeId: 'EMP-1002', name: 'Sarah Jenkins', department: 'IT Infrastructure & Operations', basicSalary: 18200, allowances: 1800, deductions: 1600, netSalary: 18400, status: 'processed', paymentDate: '2026-11-25' },
        { id: 'PAY-8803', employeeId: 'EMP-1003', name: 'Abebe Kebede', department: 'Systems Engineering & Security', basicSalary: 22000, allowances: 2000, deductions: 2100, netSalary: 21900, status: 'processed', paymentDate: '2026-11-25' },
      ],

      payrollRuns: [],
      generatePayrollRun: async (month) => {
        const { data: run } = await api.post('/admin/payroll/generate', { month });
        set((state) => ({ payrollRuns: [run, ...state.payrollRuns.filter((item) => item.month !== run.month)] }));
        return run;
      },
      markPayrollForwarded: async ({ id, generatedAt }) => {
        const { data: run } = await api.post(`/admin/payroll/runs/${encodeURIComponent(id)}/forward`, {
          generatedAt: generatedAt ?? null,
        });
        set((state) => ({
          payrollRuns: state.payrollRuns.map((item) => item.id === run.id ? run : item),
        }));
        return run;
      },

      deductions: [
        { id: 'DED-01', employeeId: 'EMP-1001', name: 'Civil Pension Contribution (7%)', type: 'Statutory', amount: 1715, frequency: 'Monthly' },
        { id: 'DED-02', employeeId: 'EMP-1001', name: 'Personal Income Tax Withholding', type: 'Statutory', amount: 485, frequency: 'Monthly' },
        { id: 'DED-03', employeeId: 'EMP-1002', name: 'Civil Pension Contribution (7%)', type: 'Statutory', amount: 1274, frequency: 'Monthly' },
        { id: 'DED-04', employeeId: 'EMP-1003', name: 'Civil Pension Contribution (7%)', type: 'Statutory', amount: 1540, frequency: 'Monthly' },
      ],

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

      applicantStages: [],
      updateApplicantStage: async (id, stage, status) => {
        const { data: updated } = await api.patch(`/admin/recruitment/applications/${encodeURIComponent(id)}/decision`, { stage, status });
        set((state) => ({
          applicants: state.applicants.map((app) => String(app.id) === String(id) ? updated : app),
        }));
        return updated;
      },

      notifications: [],

      markNotificationAsRead: (id) => {
        set((state) => ({
          notifications: (state.notifications || []).map((n) => (n.id === id ? { ...n, read: true } : n)),
        }));
        syncAdminApi(`/notifications/${id}/read`, 'PUT');
      },

      setNotificationRead: async (id, read) => {
        const { data } = await api.put(`/admin/notifications/${encodeURIComponent(id)}/read`, { read });
        set((state) => ({ notifications: state.notifications.map((entry) => entry.id === id
          ? { ...entry, read: data.read } : entry) }));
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
      saveCompanyProfile: async (changes) => {
        const { data: updated } = await api.put('/admin/settings', changes);
        set((state) => ({ settings: { ...state.settings, ...updated } }));
      },

      hydrateFromBackend: async () => {
        const snapshot = get();
        const user = snapshot.adminUser;
        if (!user || hydratingUser === user) return;
        hydratingUser = user;
        const request = (path) => fetch(`${ADMIN_API_BASE}${path}`, {
          credentials: 'include',
          signal: AbortSignal.timeout(12000),
        });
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
            payrollRes,
          ] = await Promise.allSettled([
            request('/departments'),
            request('/employees'),
            request('/leave/requests'),
            request('/recruitment/jobs'),
            request('/recruitment/applications'),
            request('/communications/announcements'),
            request('/communications/documents'),
            request('/communications/services'),
            request('/communications/reports'),
            request('/notifications'),
            request('/grades'),
            request('/leave/settings'),
            request('/growth/rewards'),
            request('/growth/discipline'),
            request('/growth/career'),
            request('/settings'),
            request('/attendance/logs'),
            request('/payroll/runs'),
          ]);

          if (get().adminUser !== user) return;
          if (deptRes.status === 'fulfilled' && deptRes.value.status === 401) {
            get().setAdminUser(null);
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
            if (Array.isArray(j.data?.stages)) updates.applicantStages = j.data.stages;
          }
          if (annRes.status === 'fulfilled' && annRes.value.ok) {
            const j = await annRes.value.json();
            if (Array.isArray(j.data)) {
              updates.announcements = j.data.map((a) => ({
                ...a,
                message: a.message || a.content || '',
                author: a.author || a.postedBy || 'HR Management',
                audience: a.targetAudience || a.audience || 'EMPLOYEES',
              }));
            }
          }
          if (docRes.status === 'fulfilled' && docRes.value.ok) {
            const j = await docRes.value.json();
            if (Array.isArray(j.data)) updates.documents = j.data.map((doc) => ({
              ...doc,
              title: doc.title || doc.name,
              fileType: doc.fileType || doc.type,
              fileSize: doc.fileSize || doc.size,
            }));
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
          if (payrollRes.status === 'fulfilled' && payrollRes.value.ok) {
            const j = await payrollRes.value.json();
            if (Array.isArray(j.data)) updates.payrollRuns = j.data;
          }

          if (get().adminUser === user) {
            const dashboardReceived = ['departments', 'employees', 'leaveRequests', 'jobs', 'attendanceRecords', 'payrollRuns']
              .every((key) => Object.hasOwn(updates, key));
            const payrollReceived = Object.hasOwn(updates, 'payrollRuns');
            const gradesReceived = Object.hasOwn(updates, 'grades');
            const current = get();
            // Do not replace a completed write with a snapshot fetched before that write.
            for (const key of Object.keys(updates)) {
              if (current[key] !== snapshot[key]) delete updates[key];
            }
            set({
              ...updates,
              dashboardStatus: refreshedStatus(current.dashboardStatus, dashboardReceived),
              payrollStatus: refreshedStatus(current.payrollStatus, payrollReceived),
              gradeStatus: refreshedStatus(current.gradeStatus, gradesReceived),
            });
          }
        } catch {
          if (get().adminUser === user) {
            set((state) => ({
              dashboardStatus: refreshedStatus(state.dashboardStatus, false),
              payrollStatus: refreshedStatus(state.payrollStatus, false),
              gradeStatus: refreshedStatus(state.gradeStatus, false),
            }));
          }
        } finally {
          if (hydratingUser === user) hydratingUser = undefined;
        }
      },
    }),
    {
      name: 'hrms-admin-storage-v10',
      partialize: ({ adminUser, dashboardStatus, payrollStatus, gradeStatus, settings, ...state }) => {
        for (const key of serverLists) delete state[key];
        return { ...state, settings: { ...settings, logoUrl: undefined } };
      },
      merge: (persisted, current) => ({
        ...current, ...persisted, adminUser: null,
        dashboardStatus: current.dashboardStatus, payrollStatus: current.payrollStatus,
        gradeStatus: current.gradeStatus,
        ...Object.fromEntries(serverLists.map((key) => [key, current[key]])),
      }),
    }
  )
);

export default useAdminStore;
