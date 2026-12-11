import { create } from 'zustand';
import { persist } from 'zustand/middleware';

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

const initialDepartments = [
  { id: 5, name: 'Cybersecurity & Quality Assurance', code: 'CQA', headId: '2121', status: 'Active' },
  { id: 4, name: 'Database & Cloud Administration', code: 'DCA', headId: 'Epy123', status: 'Active' },
  { id: 1, name: 'Hadiya Science Information Technology', code: 'HSIT', headId: 'HD-IT-001', status: 'Active' },
  { id: 3, name: 'Network & Infrastructure', code: 'NET', headId: '', status: 'Active' },
  { id: 11, name: 'Software Engineering', code: 'SWE', headId: '', status: 'Active' },
];

const initialEmployees = [
  {
    id: 'HD-IT-001',
    firstName: 'Sisay',
    lastName: 'Kebede',
    name: 'Sisay Kebede',
    email: 'emp001',
    phone: '+251 95 567 8901',
    department: 'Hadiya Science Information Technology',
    departmentId: 1,
    designation: 'IT Director & Systems Lead',
    qualification: 'MSc in Computer Science',
    grade: 'Grade III (Senior)',
    employmentType: 'Permanent',
    status: 'Active',
    joinDate: '2022-01-13',
    hiredDate: '2022-01-13',
    salary: 16500,
    basicSalary: 16500,
    portalRole: 'Head of Department',
  },
  {
    id: '2121',
    firstName: 'Tsedeke',
    lastName: 'Wondimu',
    name: 'Tsedeke Wondimu',
    email: 'Tesfaye',
    phone: '+251 94 456 7890',
    department: 'Cybersecurity & Quality Assurance',
    departmentId: 5,
    designation: 'Quality Assurance Officer',
    qualification: 'BCS',
    grade: 'Grade IV',
    employmentType: 'Permanent',
    status: 'Active',
    joinDate: '2026-10-22',
    hiredDate: '2026-10-22',
    salary: 24000,
    basicSalary: 24000,
    portalRole: 'Employee',
  },
  {
    id: '5601',
    firstName: 'Tesfaye',
    lastName: 'Alemayew',
    name: 'Tesfaye Alemayew',
    email: 'alemayeh150@gmail.com',
    phone: '+251 93 345 6789',
    department: 'Software Engineering',
    departmentId: 11,
    designation: 'Senior Software Engineer',
    qualification: 'BCS',
    grade: 'Grade IV',
    employmentType: 'Permanent',
    status: 'Active',
    joinDate: '2026-10-21',
    hiredDate: '2026-10-21',
    salary: 24000,
    basicSalary: 24000,
    portalRole: 'Employee',
  },
  {
    id: 'Epy123',
    firstName: 'Besufekad',
    lastName: 'Ermias',
    name: 'Besufekad Ermias',
    email: 'babi',
    phone: '+251 91 123 4567',
    department: 'Database & Cloud Administration',
    departmentId: 4,
    designation: 'Database & Cloud Administrator',
    qualification: 'Diploma',
    grade: 'Grade II (Associate)',
    employmentType: 'Permanent',
    status: 'Active',
    joinDate: '2026-10-30',
    hiredDate: '2026-10-30',
    salary: 11200,
    basicSalary: 11200,
    portalRole: 'HR Manager',
  },
  {
    id: 'T2323',
    firstName: 'Tedwodros',
    lastName: 'Kifle',
    name: 'Tedwodros Kifle',
    email: 'tiblet',
    phone: '+251 92 234 5678',
    department: 'Cybersecurity & Quality Assurance',
    departmentId: 5,
    designation: 'Cybersecurity Analyst',
    qualification: 'Bcs',
    grade: 'Grade II (Associate)',
    employmentType: 'Permanent',
    status: 'Active',
    joinDate: '2026-10-24',
    hiredDate: '2026-10-24',
    salary: 11200,
    basicSalary: 11200,
    portalRole: 'Employee',
  },
];

const initialGrades = [
  { id: 'GR-1', name: 'Executive-I', code: 'EX-1', salary: 24500, category: 'Executive', staffCount: 1 },
  { id: 'GR-2', name: 'Executive-II', code: 'EX-2', salary: 22000, category: 'Executive', staffCount: 1 },
  { id: 'GR-3', name: 'Senior-I', code: 'SR-1', salary: 15800, category: 'Technical Specialist', staffCount: 1 },
  { id: 'GR-4', name: 'Senior-II', code: 'SR-2', salary: 18200, category: 'Technical Specialist', staffCount: 1 },
  { id: 'GR-5', name: 'Managerial-I', code: 'MG-1', salary: 16500, category: 'Operations & Management', staffCount: 1 },
  { id: 'GR-6', name: 'Standard Professional', code: 'SP-1', salary: 11200, category: 'Civil Service', staffCount: 0 },
];

const initialCareerMilestones = [
  { id: 'CM-1', employeeId: 'EMP-1001', employeeName: 'Michael Chen', milestoneType: 'promotion', previousGrade: 'Executive-II', newGrade: 'Executive-I', effectiveDate: '2026-03-01', description: 'Promoted to Director of Cloud Systems following departmental review.', status: 'HISTORICAL' },
  { id: 'CM-2', employeeId: 'EMP-1002', employeeName: 'Sarah Jenkins', milestoneType: 'step_increment', previousGrade: 'Senior-I', newGrade: 'Senior-II', effectiveDate: '2026-01-15', description: 'Annual civil service step increment and performance appraisal approval.', status: 'HISTORICAL' },
];

const initialRewards = [
  { id: 'REW-1', employeeId: 'EMP-1001', employeeName: 'Michael Chen', department: 'Database & Cloud Systems', title: 'Institutional Innovation Award', category: 'Innovation', date: '2026-10-20', description: 'Led successful modernization and zero-downtime database migration.' },
  { id: 'REW-2', employeeId: 'EMP-1003', employeeName: 'Abebe Kebede', department: 'Systems Engineering & Security', title: 'Cybersecurity Excellence Recognition', category: 'Excellence', date: '2026-09-15', description: 'Zero incidents in institutional security audits for two consecutive cycles.' },
];

const initialDiscipline = [
  { id: 'DIS-1', employeeId: 'EMP-1004', employeeName: 'Almaz Tadesse', department: 'Administration & HR Services', violation: 'Late filing of quarterly audit report', sanction: 'Formal Written Warning', date: '2026-08-10', status: 'Resolved' },
];

const initialAnnouncements = [
  { id: 'ANN-1', title: 'Official Launch of the Hadiya Science HRMS Admin Command Center', category: 'General', author: 'Besufekad Ermias', audience: 'All Departments', date: '2026-11-01', message: 'The integrated human resource management portal is live for civil workforce logistics and payroll.' },
  { id: 'ANN-2', title: 'Annual Performance Appraisal Cycle 2026-Q4', category: 'HR Operations', author: 'HR Department', audience: 'Department Heads & Supervisors', date: '2026-11-15', message: 'All department heads must finalize and submit employee performance evaluations by Dec 15.' },
];

const initialReports = [
  { id: 'REP-101', title: 'Q3 Personnel Payroll & Deductions Summary', category: 'Payroll & Finance', submittedBy: 'Dawit Mengistu', date: '2026-11-18', status: 'Approved', fileSize: '1.4 MB' },
  { id: 'REP-102', title: 'Annual Civil Service Workforce Distribution Analysis', category: 'Workforce', submittedBy: 'Almaz Tadesse', date: '2026-11-20', status: 'Published', fileSize: '2.8 MB' },
];

const initialDocuments = [
  { id: 'DOC-1', title: 'Institutional IT Security Policy & Compliance Standards 2026', category: 'Directives', audience: 'Public & Staff', fileType: 'PDF', fileSize: '3.2 MB', publishedDate: '2026-10-05' },
  { id: 'DOC-2', title: 'Civil Service Human Resource Guideline & Leave Regulations', category: 'Regulations', audience: 'All Personnel', fileType: 'PDF', fileSize: '1.8 MB', publishedDate: '2026-09-12' },
];

const initialServices = [
  { id: 'SRV-1', name: 'Government Cloud Infrastructure Provisioning', type: 'INFRASTRUCTURE', audience: 'Public Institutions', status: 'Published', description: 'Managed virtual machines and secure database instances for public sector agencies.' },
  { id: 'SRV-2', name: 'Advanced Cybersecurity Awareness & Readiness Workshop', type: 'TRAINING', audience: 'Civil Servants', status: 'Published', description: 'Quarterly training program in phishing defense, endpoint security, and compliance.' },
  { id: 'SRV-3', name: 'Public Digital Identity & Authentication Gateway', type: 'INTEGRATION', audience: 'Developers & Agencies', status: 'Published', description: 'Standardized OAuth2/OIDC integration API for civil authority verification.' },
];

const initialLeaveSettings = {
  defaultEntitlement: 90,
  maxBalance: 90,
  dayCounting: 'calendar',
  noticeDays: 0,
  requireRejectionReason: true,
};

const initialLeaveRequests = [
  {
    id: "LV-001",
    employeeId: "5601",
    employeeName: "Tesfaye Alemayew",
    name: "Tesfaye Alemayew",
    department: "Software Engineering",
    startDate: "2026-10-31",
    endDate: "2026-11-06",
    daysRequested: 7,
    reason: "Official annual leave",
    status: "APPROVED",
  },
  {
    id: "LV-002",
    employeeId: "Epy123",
    employeeName: "Besufekad Ermias",
    name: "Besufekad Ermias",
    department: "Database & Cloud Administration",
    startDate: "2026-11-30",
    endDate: "2026-12-29",
    daysRequested: 30,
    reason: "Official annual leave",
    status: "REJECTED",
  },
  {
    id: "LV-003",
    employeeId: "T2323",
    employeeName: "Tedwodros Kifle",
    name: "Tedwodros Kifle",
    department: "Cybersecurity & Quality Assurance",
    startDate: "2026-10-29",
    endDate: "2026-11-27",
    daysRequested: 30,
    reason: "Official annual leave",
    status: "APPROVED",
  },
];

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
      adminUser: {
        id: 'ADM-01',
        name: 'Besufekad Ermias',
        email: 'besufekad.ermias@hadiya.gov.et',
        role: 'HR Manager',
        department: 'Administration & HR Services',
        loginEmail: 'besufekad.ermias@hadiya.gov.et',
        profile: { fullName: 'Besufekad Ermias' },
      },
      setAdminUser: (adminUser) => set({
        adminUser: adminUser ? { ...adminUser, role: adminUser.role === 'Super Admin' ? 'HR Admin' : (adminUser.role || 'HR Admin') } : adminUser,
      }),

      departments: initialDepartments,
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

      employees: initialEmployees,
      addEmployee: (emp) => {
        const created = { ...emp, id: emp.id || `EMP-${Math.floor(1000 + Math.random() * 9000)}` };
        const change = created.department
          ? {
              id: `chg-${Date.now()}`,
              title: `Assigned ${created.name || `${created.firstName || ''} ${created.lastName || ''}`.trim()}`,
              description: `Joined ${created.department}.`,
              timestamp: new Date().toISOString(),
            }
          : null;
        set((state) => ({
          employees: [created, ...state.employees],
          departmentChanges: change
            ? [change, ...(state.departmentChanges || [])].slice(0, 15)
            : state.departmentChanges || [],
        }));
        syncAdminApi('/employees', 'POST', created);
      },
      updateEmployee: (id, updated) => {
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
          employees: state.employees.map((e) => (e.id === id ? { ...e, ...updated } : e)),
          departmentChanges: change
            ? [change, ...(state.departmentChanges || [])].slice(0, 15)
            : state.departmentChanges || [],
        }));
        syncAdminApi(`/employees/${id}`, 'PUT', updated);
      },
      deleteEmployee: (id) => {
        set((state) => ({ employees: state.employees.filter((e) => e.id !== id) }));
        syncAdminApi(`/employees/${id}`, 'DELETE');
      },

      grades: initialGrades,
      addGrade: (grade) => {
        const created = { ...grade, id: `GR-${Date.now()}`, staffCount: 0 };
        set((state) => ({ grades: [...state.grades, created] }));
        syncAdminApi('/grades', 'POST', created);
      },
      deleteGrade: (id) => {
        set((state) => ({ grades: state.grades.filter((g) => g.id !== id) }));
        syncAdminApi(`/grades/${id}`, 'DELETE');
      },

      careerMilestones: initialCareerMilestones,
      addCareerMilestone: (cm) => {
        set((state) => ({ careerMilestones: [cm, ...state.careerMilestones] }));
        syncAdminApi('/growth/career', 'POST', cm);
      },

      rewards: initialRewards,
      addReward: (rew) => {
        set((state) => ({ rewards: [rew, ...state.rewards] }));
        syncAdminApi('/growth/rewards', 'POST', rew);
      },
      deleteReward: (id) => {
        set((state) => ({ rewards: state.rewards.filter((r) => r.id !== id) }));
        syncAdminApi(`/growth/rewards/${id}`, 'DELETE');
      },

      disciplinaryActions: initialDiscipline,
      addDisciplinaryAction: (action) => {
        set((state) => ({ disciplinaryActions: [action, ...state.disciplinaryActions] }));
        syncAdminApi('/growth/discipline', 'POST', action);
      },
      deleteDisciplinaryAction: (id) => {
        set((state) => ({ disciplinaryActions: state.disciplinaryActions.filter((d) => d.id !== id) }));
        syncAdminApi(`/growth/discipline/${id}`, 'DELETE');
      },

      announcements: initialAnnouncements,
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

      reports: initialReports,
      documents: initialDocuments,
      addDocument: (doc) => {
        set((state) => ({ documents: [doc, ...state.documents] }));
        syncAdminApi('/communications/documents', 'POST', doc);
      },
      deleteDocument: (id) => {
        set((state) => ({ documents: state.documents.filter((d) => d.id !== id) }));
        syncAdminApi(`/communications/documents/${id}`, 'DELETE');
      },

      services: initialServices,
      addService: (srv) => {
        set((state) => ({ services: [srv, ...state.services] }));
        syncAdminApi('/communications/services', 'POST', srv);
      },
      deleteService: (id) => {
        set((state) => ({ services: state.services.filter((s) => s.id !== id) }));
        syncAdminApi(`/communications/services/${id}`, 'DELETE');
      },

      leaveSettings: initialLeaveSettings,
      leaveRequests: initialLeaveRequests,
      leaveBalances: initialLeaveBalances,
      addLeaveRequest: (leave) => {
        const created = { ...leave, id: `LV-${Math.floor(100 + Math.random() * 900)}` };
        set((state) => ({ leaveRequests: [created, ...state.leaveRequests] }));
        syncAdminApi('/leave/requests', 'POST', created);
      },
      updateLeaveStatus: (id, status, notes = '') => {
        set((state) => ({
          leaveRequests: state.leaveRequests.map((l) => (l.id === id ? { ...l, status, reviewNotes: notes } : l)),
        }));
        syncAdminApi(`/leave/requests/${id}/status`, 'PATCH', { status, notes });
      },
      updateLeaveSettings: (newSettings) => {
        set((state) => ({ leaveSettings: { ...state.leaveSettings, ...newSettings } }));
        syncAdminApi('/leave/settings', 'PUT', newSettings);
      },
      updateLeaveEntitlement: (employeeId, accrued, reason = '') => set((state) => ({
        leaveBalances: state.leaveBalances.map((b) => b.employeeId === employeeId ? { ...b, accrued: Number(accrued), remaining: Number(accrued) - b.used, reason } : b)
      })),

      attendanceRecords: [
        { id: 'att-1', employeeId: 'EMP-1001', name: 'Dr. Michael Chen', department: 'Database & Cloud Systems', date: '2026-11-23', checkIn: '08:24 AM', checkOut: '05:12 PM', status: 'present', hoursWorked: 8.8 },
        { id: 'att-2', employeeId: 'EMP-1002', name: 'Sarah Jenkins', department: 'IT Infrastructure & Operations', date: '2026-11-23', checkIn: '08:42 AM', checkOut: '05:00 PM', status: 'present', hoursWorked: 8.3 },
        { id: 'att-3', employeeId: 'EMP-1003', name: 'Abebe Kebede', department: 'Systems Engineering & Security', date: '2026-11-23', checkIn: '08:15 AM', checkOut: '05:02 PM', status: 'present', hoursWorked: 8.8 },
      ],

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

      payrollRuns: [
        {
          id: 'PR-2026-10',
          month: '2026-10',
          status: 'FORWARDED_TO_FINANCE',
          generatedAt: '2026-10-31T17:00:00Z',
          forwardedAt: '2026-11-02T09:00:00Z',
          preparedBy: 'Besufekad Ermias',
          policy: {
            pensionRate: 7,
            employerPensionRate: 11,
            taxBands: [
              { upTo: 600, rate: 0, offset: 0 },
              { upTo: 1650, rate: 10, offset: 60 },
              { upTo: 3200, rate: 15, offset: 142.5 },
              { upTo: 5250, rate: 20, offset: 302.5 },
              { upTo: 7800, rate: 25, offset: 565 },
              { upTo: 10900, rate: 30, offset: 955 },
              { upTo: null, rate: 35, offset: 1500 },
            ],
          },
          rows: [
            {
              employeeId: 'HD-IT-001',
              employeeName: 'Sisay Kebede',
              department: 'Hadiya Science Information Technology',
              gross: 16500,
              incomeTax: 4275,
              pension: 1155,
              employerPension: 1815,
              otherDeductions: 0,
              net: 11070,
              deductionItems: [],
            },
            {
              employeeId: 'Epy123',
              employeeName: 'Besufekad Ermias',
              department: 'Database & Cloud Administration',
              gross: 11200,
              incomeTax: 2420,
              pension: 784,
              employerPension: 1232,
              otherDeductions: 0,
              net: 7996,
              deductionItems: [],
            },
            {
              employeeId: '2121',
              employeeName: 'Tsedeke Wondimu',
              department: 'Cybersecurity & Quality Assurance',
              gross: 32000,
              incomeTax: 9700,
              pension: 2240,
              employerPension: 3520,
              otherDeductions: 0,
              net: 20060,
              deductionItems: [],
            },
            {
              employeeId: '5601',
              employeeName: 'Tesfaye Alemayew',
              department: 'Software Engineering',
              gross: 24000,
              incomeTax: 6900,
              pension: 1680,
              employerPension: 2640,
              otherDeductions: 0,
              net: 15420,
              deductionItems: [],
            },
            {
              employeeId: 'T2323',
              employeeName: 'Tedwodros Kifle',
              department: 'Cybersecurity & Quality Assurance',
              gross: 11200,
              incomeTax: 2420,
              pension: 784,
              employerPension: 1232,
              otherDeductions: 0,
              net: 7996,
              deductionItems: [],
            },
          ],
        },
      ],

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

      jobs: [
        {
          id: 'JOB-005',
          title: 'Senior Software Engineer',
          department: 'Software Engineering',
          departmentId: 'dept-swe',
          deadline: '2026-11-05',
          status: 'OPEN',
          description: 'Design, build, and maintain software systems. Support code reviews and mentor developers.',
          applicantCount: 0,
        },
        {
          id: 'JOB-004',
          title: 'Full Stack Developer',
          department: 'Software Engineering',
          departmentId: 'dept-swe',
          deadline: '2026-10-28',
          status: 'OPEN',
          description: 'Build accessible web applications and maintain backend services and databases.',
          applicantCount: 0,
        },
        {
          id: 'JOB-003',
          title: 'Cybersecurity Officer',
          department: 'Cybersecurity & Quality Assurance',
          departmentId: 'dept-cqa',
          deadline: '2026-10-20',
          status: 'OPEN',
          description: 'Implement security policies, vulnerability auditing, and incident response.',
          applicantCount: 1,
        },
        {
          id: 'JOB-002',
          title: 'Network Infrastructure Administrator',
          department: 'Network & Infrastructure',
          departmentId: 'dept-net',
          deadline: '2026-11-21',
          status: 'OPEN',
          description: 'Manage the regional network backbone, data center connections, and server infrastructure.',
          applicantCount: 0,
        },
        {
          id: 'JOB-001',
          title: 'Senior Full Stack Software Engineer',
          department: 'Hadiya Science Information Technology',
          departmentId: 'dept-hsit',
          deadline: '2026-12-27',
          status: 'OPEN',
          description: 'Develop institutional software using Node.js, React, and MySQL. Collaborate with the IT team to improve public services.',
          applicantCount: 2,
        },
      ],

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

      applicants: [
        {
          id: 'APP-004',
          jobId: 'JOB-001',
          fullName: 'Tedwodros Kifle',
          jobTitle: 'Senior Full Stack Software Engineer',
          department: 'Hadiya Science Information Technology',
          nationalId: '234567',
          email: 'dawit@example.com',
          phone: '+251900000001',
          appliedDate: '2026-10-24',
          status: 'PENDING',
          credentialsUrl: '',
        },
        {
          id: 'APP-003',
          jobId: 'JOB-003',
          fullName: 'Tsedeke Wondimu',
          jobTitle: 'Cybersecurity Officer',
          department: 'Cybersecurity & Quality Assurance',
          nationalId: '234567',
          email: 'tesfaye.h@example.com',
          phone: '+251900000002',
          appliedDate: '2026-10-24',
          status: 'PENDING',
          credentialsUrl: '',
        },
        {
          id: 'APP-002',
          jobId: 'JOB-001',
          fullName: 'Tsedeke Wondimu',
          jobTitle: 'Senior Full Stack Software Engineer',
          department: 'Hadiya Science Information Technology',
          nationalId: '234567',
          email: 'tesfaye.h@example.com',
          phone: '+251900000002',
          appliedDate: '2026-10-24',
          status: 'PENDING',
          credentialsUrl: '',
        },
        {
          id: 'APP-001',
          jobId: 'JOB-002',
          fullName: 'Tesfaye Alemayew',
          jobTitle: 'Network Infrastructure Administrator',
          department: 'Network & Infrastructure',
          nationalId: '123456',
          email: 'tesfaye.a@example.com',
          phone: '+251900000003',
          appliedDate: '2026-10-22',
          status: 'PENDING',
          credentialsUrl: '',
        },
      ],

      updateApplicantStage: (id, stage, status) => {
        set((state) => ({
          applicants: state.applicants.map((app) => (app.id === id ? { ...app, stage: stage || app.stage, status: status || app.status } : app)),
        }));
        syncAdminApi(`/recruitment/applications/${id}/decision`, 'PATCH', { stage, status });
      },

      notifications: [
        { id: 'notif-1', title: 'System Notification', message: 'Hadiya Science And Technology Portal initialized successfully.', timestamp: '2026-11-23T08:00:00Z', read: false, type: 'system', priority: 'medium' },
        { id: 'notif-2', title: 'Payroll Run Generated', message: 'Processed Net Payroll batch amounting to ETB 62,542.', timestamp: '2026-11-23T09:15:00Z', read: false, type: 'payroll', priority: 'high' },
        { id: 'notif-3', title: 'Active Vacancy Postings', message: '5 active vacancies published to institutional careers page.', timestamp: '2026-11-23T10:20:00Z', read: true, type: 'recruitment', priority: 'low' },
      ],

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
          ] = await Promise.allSettled([
            fetch(`${ADMIN_API_BASE}/departments`, { credentials: 'include' }),
            fetch(`${ADMIN_API_BASE}/employees`, { credentials: 'include' }),
            fetch(`${ADMIN_API_BASE}/leave/requests`, { credentials: 'include' }),
            fetch(`${ADMIN_API_BASE}/recruitment/jobs`, { credentials: 'include' }),
            fetch(`${ADMIN_API_BASE}/recruitment/applications`, { credentials: 'include' }),
            fetch(`${ADMIN_API_BASE}/communications/announcements`, { credentials: 'include' }),
            fetch(`${ADMIN_API_BASE}/communications/documents`, { credentials: 'include' }),
            fetch(`${ADMIN_API_BASE}/communications/services`, { credentials: 'include' }),
            fetch(`${ADMIN_API_BASE}/communications/reports`, { credentials: 'include' }),
            fetch(`${ADMIN_API_BASE}/notifications`, { credentials: 'include' }),
            fetch(`${ADMIN_API_BASE}/grades`, { credentials: 'include' }),
            fetch(`${ADMIN_API_BASE}/leave/settings`, { credentials: 'include' }),
            fetch(`${ADMIN_API_BASE}/growth/rewards`, { credentials: 'include' }),
            fetch(`${ADMIN_API_BASE}/growth/discipline`, { credentials: 'include' }),
            fetch(`${ADMIN_API_BASE}/growth/career`, { credentials: 'include' }),
            fetch(`${ADMIN_API_BASE}/settings`, { credentials: 'include' }),
            fetch(`${ADMIN_API_BASE}/attendance/logs`, { credentials: 'include' }),
          ]);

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
            if (Array.isArray(j.data) && j.data.length) updates.grades = j.data;
          }
          if (leaveSetRes.status === 'fulfilled' && leaveSetRes.value.ok) {
            const j = await leaveSetRes.value.json();
            if (j.data && typeof j.data === 'object') updates.leaveSettings = { ...get().leaveSettings, ...j.data };
          }
          if (rewRes.status === 'fulfilled' && rewRes.value.ok) {
            const j = await rewRes.value.json();
            if (Array.isArray(j.data) && j.data.length) updates.rewards = j.data;
          }
          if (disRes.status === 'fulfilled' && disRes.value.ok) {
            const j = await disRes.value.json();
            if (Array.isArray(j.data) && j.data.length) updates.disciplinaryActions = j.data;
          }
          if (carRes.status === 'fulfilled' && carRes.value.ok) {
            const j = await carRes.value.json();
            if (Array.isArray(j.data) && j.data.length) updates.careerMilestones = j.data;
          }
          if (setRes.status === 'fulfilled' && setRes.value.ok) {
            const j = await setRes.value.json();
            if (j.data && typeof j.data === 'object') updates.settings = { ...get().settings, ...j.data };
          }
          if (attRes.status === 'fulfilled' && attRes.value.ok) {
            const j = await attRes.value.json();
            if (Array.isArray(j.data?.logs)) updates.attendanceRecords = j.data.logs;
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
    }
  )
);

export default useAdminStore;
