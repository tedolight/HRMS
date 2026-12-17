import { AsyncLocalStorage } from 'node:async_hooks';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { changePortalRecords, readPortalRecords } from '../database/portalRecords.js';
import { matchesEmployeePassword, upgradeEmployeePasswords } from './employee/employee.model.js';
import { listJobGrades } from './employee/grade.model.js';
import { countLeaveDays, dateInEastAfrica, getLeaveYear, isDateOnly, shiftDate } from '../utils/leaveDates.js';
import { isRequestId, isoTimestamp, normalizeReportLink, submissionError, validateRequestId } from '../utils/employeeSubmission.js';
import { applicationDecision, applicationProgress } from '../utils/applicationProgress.js';
import bcrypt from 'bcryptjs';

const STORE_PATH = new URL('../../data/store.json', import.meta.url);
const scope = new AsyncLocalStorage();

// Initial seed data based on the client portal and department structure
const INITIAL_DATA = {
  vacancies: [],
  departments: [],
  news: [],
  documents: [],
  publicServices: [],
  employees: [],
  enquiries: [],
};

export function publicEmployee(employee) {
  if (!employee) return employee;
  const { password, temporaryPassword, passwordHash, ...profile } = employee;
  return profile;
}

function recentRecords(records, includedId) {
  records.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  const recent = records.slice(0, 200);
  if (includedId && !recent.some((record) => record.id === String(includedId))) {
    const included = records.find((record) => record.id === String(includedId));
    if (included) recent[recent.length - 1] = included;
  }
  return recent;
}

const employeeIdKey = (id) => String(id ?? '').toLowerCase();
const departmentNameKey = (name) => typeof name === 'string' ? name.trim().toLowerCase() : '';
const hasHeadRole = (employee) =>
  employee.role === 'DEPARTMENT_HEAD' ||
  employee.portalRole === 'Team Leader' ||
  employee.portalRole === 'Head of Department';
const hasHeadDepartmentRole = (employee) =>
  employee.role === 'HEAD_DEPARTMENT' ||
  employee.portalRole === 'Head Department';
const belongsToDepartment = (employee, department) => {
  const name = departmentNameKey(employee.department);
  return name ? name === departmentNameKey(department.name)
    : employee.departmentId != null && String(employee.departmentId) === String(department.id);
};

export function readLegacyStore() {
  let data;
  try {
    data = JSON.parse(readFileSync(STORE_PATH, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    data = structuredClone(INITIAL_DATA);
  }
  data.employees = upgradeEmployeePasswords(data.employees).map((employee) => {
    const department = (data.departments || []).find((item) =>
      departmentNameKey(item.name) === departmentNameKey(employee.department));
    return department && employee.departmentId == null ? { ...employee, departmentId: department.id } : employee;
  });
  return data;
}

class DataStore {
  #defaults = structuredClone(INITIAL_DATA);

  get data() {
    return scope.getStore()?.data ?? this.#defaults;
  }

  set data(data) {
    const active = scope.getStore();
    if (active) active.data = data;
    else this.#defaults = data;
  }

  async withSnapshot(work, options) {
    const data = await readPortalRecords(options);
    return scope.run({ data }, work);
  }

  change(work, options) {
    return changePortalRecords(async (data, connection) => {
      const draft = { data, writable: true };
      const result = await scope.run(draft, () => work(connection));
      return { result, data: draft.data };
    }, options);
  }

  save() {
    if (!scope.getStore()?.writable) throw new Error('Portal changes must run in a database transaction.');
  }

  saveWithNotification(collection, record, notification) {
    const previous = this.data;
    this.data = {
      ...previous,
      [collection]: [record, ...(previous[collection] || [])],
      notifications: [...(previous.notifications || [])],
    };
    try {
      this.addNotification(notification, true);
    } catch (error) {
      this.data = previous;
      throw error;
    }
    return record;
  }

  hashLegacyPasswords() {
    const previous = this.data;
    if (!(previous.employees || []).some((employee) => employee.password || employee.temporaryPassword)) return;
    const employees = upgradeEmployeePasswords(previous.employees);
    this.data = { ...previous, employees };
    try {
      this.save(true);
    } catch (error) {
      this.data = previous;
      throw error;
    }
  }

  // Vacancies
  getVacancies(filters = {}) {
    let list = this.data.vacancies || [];
    const { q, department, status = 'OPEN' } = filters;

    if (status && status !== 'ALL') {
      list = list.filter((v) => v.status === status);
    }

    if (department && department !== 'All') {
      list = list.filter((v) => v.department === department);
    }

    if (q) {
      const term = q.toLowerCase();
      list = list.filter(
        (v) =>
          v.title.toLowerCase().includes(term) ||
          v.description.toLowerCase().includes(term) ||
          v.department.toLowerCase().includes(term)
      );
    }

    return list;
  }

  getVacancyById(id) {
    return (this.data.vacancies || []).find((v) => v.id === id);
  }

  getVacancyDepartments() {
    const list = this.data.vacancies || [];
    const set = new Set(list.map((v) => v.department).filter(Boolean));
    return ['All', ...Array.from(set)];
  }

  // Applications
  addApplication(application) {
    return this.saveWithNotification('applications', application, {
      title: 'New Job Application Received',
      message: `${application.fullName || 'Candidate'} applied for ${application.jobTitle || 'a civil service role'}.`,
      type: 'recruitment',
      category: 'RECRUITMENT',
      audience: 'ADMIN',
      link: '/recruitment/applicants',
    });
  }

  findApplication(refOrNationalId) {
    if (!refOrNationalId) return null;
    const key = String(refOrNationalId).trim();
    return this.getApplicationById(key) || this.getApplications().find(
      (application) => application.nationalId && String(application.nationalId).trim() === key,
    );
  }

  getAllApplications() {
    return this.data.applications || [];
  }

  getApplications() {
    return this.data.applications || [];
  }

  getApplicationById(id) {
    const key = String(id).trim().toUpperCase();
    return this.getApplications().find((application) => String(application.id).toUpperCase() === key);
  }

  // Departments
  getDepartments() {
    return this.data.departments || [];
  }

  getDepartmentById(id) {
    return (this.data.departments || []).find((d) => String(d.id) === String(id));
  }

  getDepartmentByName(name) {
    const key = departmentNameKey(name);
    if (!key) return undefined;
    const matches = this.getDepartments().filter((department) => departmentNameKey(department.name) === key);
    return matches.length === 1 ? matches[0] : undefined;
  }

  getDepartmentHead(department) {
    if (employeeIdKey(department.headId)) {
      const head = this.getEmployeeById(department.headId);
      return head && belongsToDepartment(head, department) ? head : undefined;
    }

    const heads = (this.data.employees || []).filter((employee) =>
      belongsToDepartment(employee, department) && hasHeadRole(employee)
    );
    return heads.length === 1 ? heads[0] : undefined;
  }

  getHeadDepartment(employee) {
    return this.getDepartments().find((department) =>
      belongsToDepartment(employee, department) &&
      employeeIdKey(this.getDepartmentHead(department)?.id) === employeeIdKey(employee.id)
    );
  }

  getDepartmentEmployees(department) {
    return (this.data.employees || []).filter((employee) => belongsToDepartment(employee, department)).map(publicEmployee);
  }

  // News
  getNews(filters = {}) {
    let list = this.data.news || [];
    const { q, category } = filters;

    if (category && category !== 'All') {
      list = list.filter((n) => n.category.toLowerCase() === category.toLowerCase());
    }

    if (q) {
      const term = q.toLowerCase();
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(term) ||
          n.excerpt.toLowerCase().includes(term)
      );
    }

    return list;
  }

  getPublicNews(filters = {}) {
    return this.getNews(filters).filter((item) => item.targetAudience === 'PUBLIC');
  }

  getNewsById(id) {
    return (this.data.news || []).find((n) => n.id === id);
  }

  // Documents
  getDocuments(filters = {}) {
    let list = this.data.documents || [];
    const { q, category } = filters;

    if (category && category !== 'All') {
      list = list.filter((d) => d.category.toLowerCase() === category.toLowerCase());
    }

    if (q) {
      const term = q.toLowerCase();
      list = list.filter(
        (d) =>
          d.name.toLowerCase().includes(term) ||
          d.category.toLowerCase().includes(term)
      );
    }

    return list;
  }

  getDocumentById(id) {
    return (this.data.documents || []).find((d) => d.id === id);
  }

  incrementDocDownloads(id) {
    const doc = this.getDocumentById(id);
    if (doc) {
      doc.downloads = (doc.downloads || 0) + 1;
      this.save();
      return doc;
    }
    return null;
  }

  // Services
  getServices(filters = {}) {
    let list = this.data.services || [];
    const { q, category } = filters;

    if (category && category !== 'All') {
      list = list.filter((s) => s.category.toLowerCase() === category.toLowerCase());
    }

    if (q) {
      const term = q.toLowerCase();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(term) ||
          s.description.toLowerCase().includes(term)
      );
    }

    return list;
  }

  getServiceById(id) {
    return (this.data.services || []).find((s) => s.id === id);
  }

  // Enquiries
  addEnquiry(enquiry, notification) {
    return this.saveWithNotification('enquiries', enquiry, notification);
  }

  isDepartmentEnquiry(enquiry, department, headId) {
    if (enquiry.departmentId !== undefined) {
      return enquiry.departmentId !== null && String(enquiry.departmentId) === String(department.id);
    }

    // Older enquiries recorded the recipient and department name before storing department IDs.
    return employeeIdKey(enquiry.targetHeadId ?? enquiry.targetEmployeeId) === employeeIdKey(headId) &&
      this.getDepartmentByName(enquiry.department) === department;
  }

  getEnquiryByTicket(ticketId) {
    return (this.data.enquiries || []).find(
      (e) => e.ticketId && e.ticketId.toUpperCase() === ticketId.trim().toUpperCase()
    );
  }

  getEnquiries() {
    return this.data.enquiries || [];
  }

  updateEnquiryStatus(ticketId, status) {
    const enq = this.getEnquiryByTicket(ticketId);
    if (enq) {
      enq.status = status;
      this.save();
      return enq;
    }
    return null;
  }

  // --- ADMIN WORKFORCE: EMPLOYEES ---
  getEmployees(filters = {}) {
    let list = this.data.employees || [];
    const { q, department, status, grade } = filters;

    if (department && department !== 'All') {
      list = list.filter((e) => e.department?.toLowerCase() === department.toLowerCase());
    }
    if (status && status !== 'All') {
      list = list.filter((e) => e.status?.toLowerCase() === status.toLowerCase());
    }
    if (grade && grade !== 'All') {
      list = list.filter((e) => e.grade?.toLowerCase() === grade.toLowerCase());
    }
    if (q) {
      const term = q.toLowerCase();
      list = list.filter(
        (e) =>
          e.name?.toLowerCase().includes(term) ||
          e.id?.toLowerCase().includes(term) ||
          e.email?.toLowerCase().includes(term) ||
          e.department?.toLowerCase().includes(term)
      );
    }
    return list.map(publicEmployee);
  }

  getEmployeeById(id) {
    return (this.data.employees || []).find((e) => String(e.id).toLowerCase() === String(id).toLowerCase());
  }

  persistRoster(action, rows, apply) {
    if (action === 'insert' && rows.some((row) => this.getEmployeeById(row.id))) {
      throw Object.assign(new Error('This employee ID is already registered.'), { status: 409 });
    }
    this.commitStoreChanges(apply());
  }

  commitStoreChanges(changes) {
    const previous = this.data;
    this.data = { ...previous, ...changes };
    try {
      this.save(true);
    } catch (error) {
      this.data = previous;
      throw error;
    }
  }

  applyHeadChange(roster, departments, { target, headId = '', relinquishingId = headId, departmentName }) {
    const nextHead = employeeIdKey(headId);
    const relinquishing = employeeIdKey(relinquishingId);
    const changes = { employees: [], departments: [] };

    const nextDepartments = departments.map((dept) => {
      let nextId = dept.headId;
      if (dept === target) nextId = headId;
      else if (relinquishing && employeeIdKey(nextId) === relinquishing) nextId = '';
      if (nextId === dept.headId) return dept;
      changes.departments.push({ id: dept.id, headId: nextId });
      return { ...dept, headId: nextId };
    });

    if (target || departmentName) {
      const otherDepartmentHeads = new Set(nextDepartments.filter((dept) => dept.headId).map((dept) => employeeIdKey(dept.headId)));
      const previousHead = employeeIdKey(target?.headId);
      roster = roster.map((member) => {
        const id = employeeIdKey(member.id);
        const isNewHead = nextHead && id === nextHead;
        if (!isNewHead) {
          const belongs = target ? belongsToDepartment(member, target) : departmentNameKey(member.department) === departmentName;
          if (otherDepartmentHeads.has(id) || (id !== previousHead && !(belongs && hasHeadRole(member)))) return member;
        }
        const role = isNewHead ? 'DEPARTMENT_HEAD' : 'EMPLOYEE';
        const portalRole = isNewHead ? 'Team Leader' : 'Employee';
        if (member.role === role && member.portalRole === portalRole) return member;
        changes.employees.push({ id: member.id, role, portalRole });
        return { ...member, role, portalRole };
      });
    }

    return { roster, departments: nextDepartments, changes };
  }

  saveEmployeeRoster(action, employee, headChange) {
    let leadershipChanges;
    this.persistRoster(action, [employee], () => {
      const employees = this.data.employees || [];
      const roster = action === 'insert'
        ? [employee, ...employees]
        : employees.map((member) => member.id === employee.id ? employee : member);
      if (!headChange) return { employees: roster };

      const departments = this.getDepartments();
      const departmentName = departmentNameKey(employee.department);
      const target = departmentName && departments.find((dept) => departmentNameKey(dept.name) === departmentName);
      const result = this.applyHeadChange(roster, departments, headChange === 'assign'
        ? { target, headId: employee.id, departmentName }
        : { relinquishingId: employee.id });
      if (result.changes.employees.length || result.changes.departments.length) {
        leadershipChanges = result.changes;
      }
      return { employees: result.roster, departments: result.departments };
    });
    return { employee, leadershipChanges };
  }

  addEmployee(empData) {
    const isHeadDept = hasHeadDepartmentRole(empData);
    const isHead = !isHeadDept && hasHeadRole(empData);
    const initialPassword = empData.password || empData.temporaryPassword || '';
    const newEmp = {
      id: String(empData.id || `HD-EMP-${Math.floor(1000 + Math.random() * 9000)}`),
      name: empData.name,
      email: empData.email,
      department: empData.department,
      departmentId: this.getDepartmentByName(empData.department)?.id ?? empData.departmentId,
      grade: empData.grade || 'Grade II',
      basicSalary: empData.basicSalary === 0 ? 0 : Number(empData.basicSalary) || 11200,
      status: empData.status || 'Active',
      hiredDate: empData.hiredDate || new Date().toISOString().split('T')[0],
      qualification: empData.qualification || 'Degree',
      gender: empData.gender,
      birthDate: empData.birthDate,
      employmentType: empData.employmentType,
      role: isHeadDept ? 'HEAD_DEPARTMENT' : isHead ? 'DEPARTMENT_HEAD' : (empData.role || 'EMPLOYEE'),
      portalRole: isHeadDept ? 'Head Department' : isHead ? 'Team Leader' : (empData.portalRole || 'Employee'),
      ...(initialPassword ? { passwordHash: bcrypt.hashSync(initialPassword, 10), mustChangePassword: Boolean(empData.temporaryPassword ?? empData.mustChangePassword) } : {}),
      createdAt: new Date().toISOString(),
    };
    return this.saveEmployeeRoster('insert', newEmp, isHead ? 'assign' : undefined);
  }

  updateEmployee(id, empData) {
    const emp = this.getEmployeeById(id);
    if (!emp) return null;
    const nextData = { ...empData, id: emp.id };
    delete nextData.passwordHash;
    delete nextData.password;
    if (nextData.temporaryPassword) {
      nextData.passwordHash = bcrypt.hashSync(nextData.temporaryPassword, 10);
      nextData.password = undefined;
      nextData.mustChangePassword = true;
      nextData.passwordChangedAt = new Date().toISOString();
    }
    nextData.temporaryPassword = undefined;
    if (nextData.portalRole) {
      nextData.role =
        nextData.portalRole === 'Head Department'
          ? 'HEAD_DEPARTMENT'
          : (nextData.portalRole === 'Team Leader' || nextData.portalRole === 'Head of Department')
            ? 'DEPARTMENT_HEAD'
            : 'EMPLOYEE';
    } else if (nextData.role === 'HEAD_DEPARTMENT') {
      nextData.portalRole = 'Head Department';
    } else if (nextData.role === 'DEPARTMENT_HEAD') {
      nextData.portalRole = 'Team Leader';
    } else if (nextData.role && (emp.portalRole === 'Head Department' || emp.portalRole === 'Team Leader' || emp.portalRole === 'Head of Department')) {
      nextData.portalRole = 'Employee';
    }
    const updated = { ...emp, ...nextData, updatedAt: new Date().toISOString() };
    const departmentChanged = departmentNameKey(emp.department) !== departmentNameKey(updated.department);
    if (departmentChanged) updated.departmentId = this.getDepartmentByName(updated.department)?.id;
    const leadershipChanged = nextData.role || (departmentChanged && hasHeadRole(updated));
    const headChange = leadershipChanged ? (hasHeadRole(updated) ? 'assign' : 'clear') : undefined;
    return this.saveEmployeeRoster('update', updated, headChange);
  }

  deleteEmployee(id) {
    const employee = this.getEmployeeById(id);
    if (!employee) return false;
    this.commitStoreChanges({ employees: this.data.employees.filter((e) => e !== employee) });
    return true;
  }

  importEmployees(empList = []) {
    const added = [];
    for (const item of empList) {
      if (item && item.name) {
        const emp = {
          id: String(item.id || `HD-IT-${Math.floor(100 + Math.random() * 900)}`),
          name: item.name,
          email: item.email || '',
          department: item.department || 'Hadiya Science Information Technology',
          grade: item.grade || 'Grade II (Associate)',
          basicSalary: Number(item.basicSalary) || 11200,
          status: item.status || 'Active',
          hiredDate: item.hiredDate || new Date().toISOString().split('T')[0],
          qualification: item.qualification || '',
        };
        added.push(emp);
      }
    }
    this.persistRoster('insert', added, () => ({ employees: [...(this.data.employees || []), ...added] }));
    return added;
  }

  // --- ADMIN WORKFORCE: DEPARTMENTS CRUD ---
  addDepartment(deptData) {
    const name = this.validateDepartmentName(deptData.name);
    if (String(deptData.headId ?? '')) {
      throw Object.assign(new Error('Assign employees to the new department before selecting a team leader.'), { status: 400 });
    }
    const newDept = {
      id: deptData.id || String(Date.now()),
      name,
      code: deptData.code || name.substring(0, 3).toUpperCase(),
      icon: deptData.icon || 'Building2',
      description: deptData.description || '',
      headId: '',
      status: deptData.status || 'Active',
      functions: deptData.functions || [],
      programmes: deptData.programmes || [],
    };
    this.commitStoreChanges({ departments: [...this.getDepartments(), newDept] });
    return newDept;
  }

  validateDepartmentName(name, previous) {
    const key = departmentNameKey(name);
    if (!key) throw Object.assign(new Error('Department name is required.'), { status: 400 });
    if (key !== departmentNameKey(previous?.name) && this.getDepartments().some((dept) => departmentNameKey(dept.name) === key)) {
      throw Object.assign(new Error('A department with this name already exists.'), { status: 409 });
    }
    return name.trim();
  }

  updateDepartment(id, deptData) {
    const previous = this.getDepartmentById(id);
    if (!previous) return null;

    const { headId: requestedHeadId, ...details } = deptData;
    const name = Object.hasOwn(details, 'name') ? this.validateDepartmentName(details.name, previous) : previous.name;
    const headId = String(requestedHeadId ?? '');
    const head = headId ? this.getEmployeeById(headId) : undefined;
    if (headId && (!head || !belongsToDepartment(head, previous))) {
      throw Object.assign(new Error('Select an employee assigned to this department.'), { status: 400 });
    }
    const setHead = requestedHeadId !== undefined;
    const department = { ...previous, ...details, name, id: previous.id, headId: setHead ? (head?.id ?? '') : previous.headId };
    const renamed = name !== previous.name;
    let workforceChanges;

    const apply = () => {
      const roster = this.data.employees || [];
      const departments = this.getDepartments();
      const result = setHead
        ? this.applyHeadChange(roster, departments, { target: previous, headId: department.headId })
        : { roster, departments, changes: { employees: [], departments: [] } };
      const changes = new Map(result.changes.employees.map((employee) => [employee.id, employee]));
      const employees = renamed ? result.roster.map((employee) => {
        if (!belongsToDepartment(employee, previous)) return employee;
        changes.set(employee.id, { ...changes.get(employee.id), id: employee.id, department: name });
        return { ...employee, department: name };
      }) : result.roster;
      workforceChanges = { employees: [...changes.values()], departments: result.changes.departments };
      return { employees, departments: result.departments.map((dept) => dept.id === department.id ? department : dept) };
    };

    this.commitStoreChanges(apply());
    return { department, workforceChanges };
  }

  deleteDepartment(id) {
    const departments = this.getDepartments();
    const remaining = departments.filter((dept) => employeeIdKey(dept.id) !== employeeIdKey(id));
    if (remaining.length === departments.length) return false;
    this.commitStoreChanges({ departments: remaining });
    return true;
  }

  // --- ADMIN OPERATIONS: ATTENDANCE ---
  getAttendanceLogs(filters = {}) {
    let list = this.data.attendance || [];
    const { date, employeeId, department } = filters;
    if (date) list = list.filter((a) => a.date === date);
    if (employeeId) list = list.filter((a) => a.employeeId === employeeId);
    if (department) list = list.filter((a) => a.department === department);
    return list;
  }

  getAttendanceOverview(date) {
    const records = this.getAttendanceLogs({ date });
    const totalEmployees = (this.data.employees || []).length;
    const present = records.filter((r) => r.status === 'Present').length;
    const late = records.filter((r) => r.status === 'Late').length;
    const absent = records.filter((r) => r.status === 'Absent').length;
    const onLeave = records.filter((r) => r.status === 'On Leave').length;

    return {
      date: date || new Date().toISOString().split('T')[0],
      totalEmployees,
      present,
      late,
      absent,
      onLeave,
      attendanceRate: totalEmployees > 0 ? Math.round(((present + late) / totalEmployees) * 100) : 0,
      records,
    };
  }

  getLateArrivals(date) {
    const records = this.getAttendanceLogs({ date });
    return records.filter((r) => r.status === 'Late');
  }

  recordAttendance(logData) {
    if (!this.data.attendance) this.data.attendance = [];
    const existing = this.data.attendance.find(
      (a) => a.employeeId === logData.employeeId && a.date === logData.date
    );
    if (existing) {
      Object.assign(existing, logData);
      this.save();
      return existing;
    }
    this.data.attendance.unshift(logData);
    this.save();
    return logData;
  }

  getAttendanceSettings() {
    const nested = this.data.settings?.attendanceSettings;
    const direct = this.data.attendanceSettings;
    const general = this.data.settings;
    return {
      startTime: direct?.startTime || nested?.startTime || general?.standardCheckInTime || '08:00',
      endTime: direct?.endTime || nested?.endTime || general?.standardCheckOutTime || '17:00',
      gracePeriod: String(direct?.gracePeriod ?? nested?.gracePeriod ?? general?.lateGracePeriodMinutes ?? '15'),
      allowedIps: direct?.allowedIps ?? nested?.allowedIps ?? '',
    };
  }

  updateAttendanceSettings(settings) {
    this.data.attendanceSettings = Object.assign(this.getAttendanceSettings(), settings);
    this.save();
    return this.data.attendanceSettings;
  }

  // --- ADMIN OPERATIONS: LEAVE ---
  getLeaveRequests(status) {
    let list = (this.data.leaveRequests || []).map((l) => {
      if (l.requesterRole) return l;
      const emp = this.getEmployeeById(l.employeeId);
      return {
        ...l,
        requesterRole: emp ? this.mapToEmployeeUser(emp).role : 'EMPLOYEE',
      };
    });
    if (status && status !== 'ALL') {
      list = list.filter((l) => l.status?.toUpperCase() === status.toUpperCase());
    }
    return list;
  }

  getLeaveRequestById(id) {
    return (this.data.leaveRequests || []).find((l) => String(l.id) === String(id));
  }

  addLeaveRequest(reqData) {
    const newReq = {
      id: reqData.id || `LV-${randomUUID()}`,
      employeeId: reqData.employeeId,
      employeeName: reqData.employeeName,
      department: reqData.department,
      startDate: reqData.startDate,
      endDate: reqData.endDate,
      daysRequested: Number(reqData.daysRequested) || 1,
      reason: reqData.reason || 'Annual leave',
      dayCounting: reqData.dayCounting || null,
      clientRequestId: reqData.clientRequestId || null,
      requesterRole: reqData.requesterRole || null,
      approverRole: reqData.approverRole || null,
      status: 'PENDING',
      requestedAt: new Date().toISOString(),
    };
    const notification =
      newReq.approverRole === 'HEAD_DEPARTMENT'
        ? {
            title: 'Team Leader Leave Request',
            message: `${newReq.employeeName || 'A team leader'} (${newReq.employeeId}) requested ${newReq.daysRequested} days leave.`,
            type: 'leave',
            category: 'LEAVE',
            audience: 'HEAD_DEPARTMENT',
            link: '/head-department/leave-requests',
          }
        : newReq.approverRole === 'DEPARTMENT_HEAD'
          ? {
              title: 'Employee Leave Request',
              message: `${newReq.employeeName || 'An employee'} (${newReq.employeeId}) requested ${newReq.daysRequested} days leave.`,
              type: 'leave',
              category: 'LEAVE',
              audience: 'DEPARTMENT_HEAD',
              department: newReq.department,
              link: '/team-leader/leave-requests',
            }
          : {
              title: 'New Leave Request Awaiting Action',
              message: `${newReq.employeeName || 'An employee'} (${newReq.employeeId}) requested ${newReq.daysRequested} days leave.`,
              type: 'leave',
              category: 'LEAVE',
              audience: 'ADMIN',
              link: '/leave/requests',
            };
    return this.saveWithNotification('leaveRequests', newReq, notification);
  }

  updateLeaveStatus(id, status, decisionReason = '', decidedBy = null) {
    const req = this.getLeaveRequestById(id);
    if (!req) return null;
    req.status = status.toUpperCase();
    req.decisionReason = decisionReason;
    req.decisionDate = new Date().toISOString().split('T')[0];
    if (decidedBy) {
      req.decidedBy = decidedBy.name || decidedBy.id;
      req.decidedByRole = decidedBy.role || '';
    }
    this.addNotification({
      title: `Leave Request ${req.status === 'APPROVED' ? 'Approved' : 'Updated'}`,
      message: `${req.employeeName || 'Employee'} leave request ${req.id} (${req.daysRequested} days) was ${req.status.toLowerCase()}.`,
      type: 'leave',
      category: 'LEAVE',
      audience: 'EMPLOYEE',
      targetEmployeeId: req.employeeId,
      link: '/leave',
    });
    this.save();
    return req;
  }

  getLeaveSettings() {
    return this.data.leaveSettings || {
      defaultEntitlement: '90',
      maxBalance: '90',
      dayCounting: 'calendar',
      noticeDays: '0',
      requireRejectionReason: true,
    };
  }

  updateLeaveSettings(settings) {
    this.data.leaveSettings = Object.assign(this.getLeaveSettings(), settings);
    this.save();
    return this.data.leaveSettings;
  }

  // --- ADMIN OPERATIONS: PAYROLL ---
  getPayrollRuns() {
    return this.data.payrollRuns || [];
  }

  getPayrollRunById(id) {
    return (this.data.payrollRuns || []).find((p) => p.id === id);
  }

  getPayrollDeductions(month) {
    const policy = this.getPayrollPolicy();
    return this.data.payrollDeductions?.[month] ?? [
      { id: 'statutory-tax', type: 'incomeTax', name: 'Income Tax', kind: 'automatic',
        description: 'Progressive ERCA civil servant income tax bands', appliesTo: 'all', active: true },
      { id: 'statutory-pension', type: 'pension', name: 'Pension Contribution', kind: 'percent',
        value: Number(policy.pensionRate), description: 'Employee civil service pension contribution', appliesTo: 'all', active: true },
    ];
  }

  savePayrollDeductions(month, deductions) {
    const previous = this.data;
    this.data = {
      ...previous,
      payrollDeductions: { ...previous.payrollDeductions, [month]: deductions },
      payrollRuns: (previous.payrollRuns || []).map((run) => run.month === month ? { ...run, deductionsChanged: true } : run),
    };
    try {
      this.save(true);
    } catch (error) {
      this.data = previous;
      throw error;
    }
  }

  generatePayrollRun(month, preparedBy = 'Admin') {
    if (!this.data.payrollRuns) this.data.payrollRuns = [];
    const employees = this.getEmployees({ status: 'Active' });
    const policy = this.getPayrollPolicy();
    const deductions = this.getPayrollDeductions(month).filter((deduction) => deduction.active);

    const calculateTax = (gross) => {
      for (const band of policy.taxBands) {
        if (band.upTo === null || gross <= band.upTo) {
          return Math.max(0, Math.round((gross * band.rate) / 100 - band.offset));
        }
      }
      return 0;
    };

    const rows = employees.map((emp) => {
      const gross = emp.basicSalary === 0 ? 0 : Number(emp.basicSalary || 11200);
      const applied = deductions.filter((deduction) => deduction.appliesTo === 'all' ||
        deduction.employeeIds.includes(String(emp.id)));
      const amount = (deduction) => {
        if (!deduction) return 0;
        if (deduction.kind === 'automatic') return calculateTax(gross);
        return deduction.kind === 'percent' ? Math.round(gross * deduction.value / 100) : deduction.value;
      };
      const incomeTax = amount(applied.find((deduction) => deduction.type === 'incomeTax'));
      const pension = amount(applied.find((deduction) => deduction.type === 'pension'));
      const deductionItems = applied.filter((deduction) => !deduction.type).map((deduction) => ({
        id: deduction.id, name: deduction.name, amount: amount(deduction),
      }));
      const otherDeductions = Math.round(deductionItems.reduce((sum, item) => sum + item.amount, 0) * 100) / 100;
      const employerPension = Math.round((gross * policy.employerPensionRate) / 100);
      const net = Math.round((gross - incomeTax - pension - otherDeductions) * 100) / 100;
      if (net < 0) throw Object.assign(new Error(`Deductions exceed gross pay for employee ${emp.id}.`), { status: 422 });

      return {
        employeeId: emp.id,
        employeeName: emp.name,
        department: emp.department,
        gross,
        incomeTax,
        pension,
        employerPension,
        otherDeductions,
        deductionItems,
        net,
      };
    });

    const totalGross = rows.reduce((acc, r) => acc + r.gross, 0);
    const totalNet = rows.reduce((acc, r) => acc + r.net, 0);

    const newRun = {
      id: `PR-${month}`,
      month,
      status: 'DRAFT',
      generatedAt: new Date().toISOString(),
      preparedBy,
      totalGross,
      totalNet,
      rows,
      policy,
    };

    // Remove existing run for this month if in DRAFT
    this.data.payrollRuns = this.data.payrollRuns.filter((p) => p.month !== month);
    this.data.payrollRuns.unshift(newRun);
    this.addNotification({
      title: `Monthly Payroll Generated (${month})`,
      message: `Payroll for ${month} has been generated for ${rows.length} employees.`,
      type: 'payroll',
      category: 'PAYROLL',
      audience: 'ADMIN',
      link: '/payroll',
    });
    this.save();
    return newRun;
  }

  forwardPayrollRun(id) {
    const run = this.getPayrollRunById(id);
    if (!run) return null;
    const previous = this.data;
    const forwarded = { ...run, status: 'FORWARDED_TO_FINANCE', forwardedAt: new Date().toISOString() };
    this.data = {
      ...previous,
      payrollRuns: previous.payrollRuns.map((item) => item.id === id ? forwarded : item),
      notifications: [...this.getNotifications()],
    };
    try {
      this.addNotification({
        title: `Payroll Forwarded to Finance (${run.month})`,
        message: `Payroll run ${run.month} was marked as forwarded to Finance.`,
        type: 'payroll',
        category: 'PAYROLL',
        audience: 'ALL',
        link: '/payroll',
      }, true);
    } catch (error) {
      this.data = previous;
      throw error;
    }
    return forwarded;
  }

  getPayrollPolicy() {
    return this.data.payrollPolicy || {
      incomeTaxStatus: 'active',
      pensionStatus: 'active',
      name: 'Ethiopian Civil Service Payroll Standard',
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
    };
  }

  updatePayrollPolicy(policy) {
    this.data.payrollPolicy = Object.assign(this.getPayrollPolicy(), policy);
    this.save();
    return this.data.payrollPolicy;
  }

  // --- ADMIN GROWTH: REWARDS & DISCIPLINE ---
  getRewards() {
    return this.data.rewards || [];
  }

  addReward(rewardData) {
    if (!this.data.rewards) this.data.rewards = [];
    const title = rewardData.awardTitle || rewardData.title || 'Institutional Award';
    const category = rewardData.category || 'Professional Achievement';
    const dateGranted = rewardData.dateGranted || rewardData.date || new Date().toISOString().split('T')[0];
    const citation = rewardData.citation || rewardData.description || '';
    const newReward = {
      id: rewardData.id || `RW-${Math.floor(100 + Math.random() * 900)}`,
      employeeId: rewardData.employeeId,
      employeeName: rewardData.employeeName || 'Employee',
      department: rewardData.department || '',
      awardTitle: title,
      title,
      category,
      dateGranted,
      date: dateGranted,
      citation,
      description: citation,
    };
    this.data.rewards.unshift(newReward);
    this.addNotification({
      title: `Award & Recognition: ${title}`,
      message: `${newReward.employeeName} was recognized with "${title}" (${category}).`,
      type: 'reward',
      category: 'REWARDS',
      audience: 'ALL',
      link: '/rewards',
    });
    this.save();
    return newReward;
  }

  deleteReward(id) {
    const initialLen = (this.data.rewards || []).length;
    this.data.rewards = (this.data.rewards || []).filter((r) => r.id !== id);
    if (this.data.rewards.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  getDiscipline() {
    return this.data.discipline || [];
  }

  addDiscipline(disData) {
    if (!this.data.discipline) this.data.discipline = [];
    const offence = disData.offence || disData.violation || 'Compliance violation';
    const penaltyType = disData.penaltyType || disData.sanction || 'Warning';
    const actionDate = disData.actionDate || disData.date || new Date().toISOString().split('T')[0];
    const notes = disData.notes || disData.description || '';
    const newDis = {
      id: disData.id || `DIS-${Math.floor(100 + Math.random() * 900)}`,
      employeeId: disData.employeeId,
      employeeName: disData.employeeName || 'Employee',
      department: disData.department || '',
      offence,
      violation: offence,
      penaltyType,
      sanction: penaltyType,
      actionDate,
      date: actionDate,
      notes,
      description: notes,
      status: disData.status || 'Active',
    };
    this.data.discipline.unshift(newDis);
    this.addNotification({
      title: `Disciplinary Notice: ${penaltyType}`,
      message: `${newDis.employeeName} (${newDis.employeeId || 'Staff'}) received a ${penaltyType}: ${offence}.`,
      type: 'discipline',
      category: 'DISCIPLINE',
      audience: 'ALL',
      link: '/notifications',
    });
    this.save();
    return newDis;
  }

  deleteDiscipline(id) {
    const initialLen = (this.data.discipline || []).length;
    this.data.discipline = (this.data.discipline || []).filter((d) => d.id !== id);
    if (this.data.discipline.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  getCareerRecords(employeeId) {
    let list = this.data.careerRecords || [];
    if (employeeId) list = list.filter((record) => String(record.employeeId) === String(employeeId));
    return list;
  }

  addCareerRecord(careerData) {
    if (!this.data.careerRecords) this.data.careerRecords = [];
    const newRec = {
      ...careerData,
      id: careerData.id || `CAR-${randomUUID()}`,
      effectiveDate: careerData.effectiveDate || new Date().toISOString().split('T')[0],
    };
    this.data.careerRecords.unshift(newRec);
    this.addNotification({
      title: 'Career Milestone Recorded',
      message: `${newRec.employeeName || 'Employee'} has a career milestone effective ${newRec.effectiveDate}.`,
      type: 'career',
      category: 'CAREER',
      audience: 'ALL',
      link: '/milestones',
    });
    this.save();
    return newRec;
  }

  // --- ADMIN COMMUNICATIONS: REPORTS ---
  getReports() {
    return this.data.reports || [];
  }

  addReport(reportData) {
    const now = new Date().toISOString();
    const newRep = {
      id: reportData.id || `REP-${randomUUID()}`,
      employeeId: reportData.employeeId ? String(reportData.employeeId) : undefined,
      submittedBy: reportData.submittedBy || 'Employee',
      submittedRole: reportData.submittedRole,
      title: reportData.title,
      content: reportData.content || '',
      attachmentUrl: reportData.attachmentUrl || '',
      clientRequestId: reportData.clientRequestId || null,
      category: reportData.category || 'General',
      date: reportData.date || now.split('T')[0],
      createdAt: reportData.createdAt || now,
      generatedAt: now.split('T')[0],
      format: reportData.format || 'PDF / XLSX',
      summary: reportData.summary || reportData.content || '',
    };
    return this.saveWithNotification('reports', newRep, {
      title: 'New Work Report Submitted',
      message: `${newRep.title} was submitted to HR management.`,
      type: 'system',
      category: 'REPORT',
      audience: 'ADMIN',
      link: '/reports',
    });
  }

  // --- RECRUITMENT DECISION & VACANCY SYNC ---
  updateApplicationDecision(id, { stageKey, scheduledDate, notes }) {
    const app = this.getApplicationById(id);
    if (!app) return null;

    const now = new Date().toISOString();
    const decision = stageKey ? applicationDecision(app, stageKey) : {};
    const updated = {
      ...app,
      ...decision,
      ...(scheduledDate !== undefined && { scheduledDate }),
      ...(notes !== undefined && { notes }),
      updatedAt: now,
    };
    const before = applicationProgress(app);
    const after = applicationProgress(updated);
    if (before.key !== after.key || before.index !== after.index) updated.stageChangedAt = now;
    else if (before.key !== 'received' && !app.stageChangedAt) updated.stageChangedAt = app.updatedAt || app.appliedAt || app.appliedDate;
    this.commitStoreChanges({ applications: this.getApplications().map((application) => application === app ? updated : application) });
    return updated;
  }

  saveVacancy(jobData) {
    if (!this.data.vacancies) this.data.vacancies = [];
    const existingIndex = this.data.vacancies.findIndex((v) => v.id === jobData.id);

    if (existingIndex >= 0) {
      this.data.vacancies[existingIndex] = {
        ...this.data.vacancies[existingIndex],
        ...jobData,
        updatedAt: new Date().toISOString(),
      };
      this.save();
      return this.data.vacancies[existingIndex];
    } else {
      const newJob = {
        id: jobData.id || `JOB-${Math.floor(100 + Math.random() * 900)}`,
        title: jobData.title,
        department: jobData.department,
        departmentId: jobData.departmentId || 11,
        type: jobData.type || 'Full Time',
        level: jobData.level || 'Mid-level',
        positions: Number(jobData.positions) || 1,
        deadline: jobData.deadline || '2026-12-31',
        status: jobData.status || 'OPEN',
        description: jobData.description || '',
        requirements: jobData.requirements || [],
        postedAt: new Date().toISOString().split('T')[0],
      };
      this.data.vacancies.unshift(newJob);
      this.addNotification({
        title: `New Vacancy: ${newJob.title}`,
        message: `${newJob.title} (${newJob.department}) is now open for applications until ${newJob.deadline}.`,
        type: 'recruitment',
        category: 'RECRUITMENT',
        audience: 'ALL',
        link: '/careers',
      });
      this.save();
      return newJob;
    }
  }

  toggleVacancyStatus(id) {
    const vac = this.getVacancyById(id);
    if (!vac) return null;
    vac.status = vac.status === 'OPEN' ? 'CLOSED' : 'OPEN';
    this.save();
    return vac;
  }

  deleteVacancy(id) {
    const initialLen = (this.data.vacancies || []).length;
    this.data.vacancies = (this.data.vacancies || []).filter((v) => v.id !== id);
    if (this.data.vacancies.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // --- ANNOUNCEMENT, DOCUMENT, SERVICE MUTATIONS (SHARED WITH CLIENT) ---
  saveAnnouncement(annData) {
    const contentString = typeof annData.content === 'string'
      ? annData.content
      : (Array.isArray(annData.content) ? annData.content.join('\n\n') : (annData.excerpt || ''));
    const contentArray = Array.isArray(annData.content)
      ? annData.content
      : [contentString];

    const newAnn = {
      id: annData.id || `ANN-${randomUUID()}`,
      title: annData.title,
      category: annData.category || 'Announcement',
      targetAudience: annData.targetAudience || 'EMPLOYEES',
      date: annData.date || new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
      author: annData.postedBy || annData.author || 'Besufekad Ermias',
      postedBy: annData.postedBy || annData.author || 'Besufekad Ermias',
      excerpt: contentString.slice(0, 160),
      content: contentArray,
      readTime: annData.readTime || '2 min read',
    };
    return this.saveWithNotification('news', newAnn, {
      title: `Announcement: ${newAnn.title}`,
      message: newAnn.excerpt || 'New official announcement published by HR Management.',
      type: 'announcement',
      category: 'ANNOUNCEMENT',
      audience: newAnn.targetAudience === 'DEPARTMENT_HEAD' ? 'DEPARTMENT_HEAD' : 'EMPLOYEE',
      link: '/news',
    });
  }

  deleteAnnouncement(id) {
    const news = this.data.news || [];
    const remaining = news.filter((item) => String(item.id) !== String(id));
    if (remaining.length === news.length) return false;
    this.commitStoreChanges({ news: remaining });
    return true;
  }

  saveDocument(docData) {
    if (!this.data.documents) this.data.documents = [];
    const newDoc = {
      id: docData.id || `DOC-${Math.floor(100 + Math.random() * 900)}`,
      name: docData.name || docData.title,
      title: docData.title || docData.name,
      category: docData.category || 'Guidelines',
      audience: docData.audience || 'Public & Staff',
      type: docData.type || docData.fileType || 'PDF',
      fileType: docData.fileType || docData.type || 'PDF',
      size: docData.size || docData.fileSize || '1.8 MB',
      fileSize: docData.fileSize || docData.size || '1.8 MB',
      fileName: docData.fileName || '',
      fileDataUrl: docData.fileDataUrl || '',
      date: docData.date || new Date().toISOString().split('T')[0],
      downloads: Number(docData.downloads) || 0,
      description: docData.description || 'Certified governance document.',
      downloadUrl: docData.downloadUrl || `/downloads/${docData.id}.pdf`,
    };
    this.data.documents.unshift(newDoc);
    this.save();
    return newDoc;
  }

  deleteDocument(id) {
    const initialLen = (this.data.documents || []).length;
    this.data.documents = (this.data.documents || []).filter((d) => d.id !== id);
    if (this.data.documents.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  saveService(srvData) {
    if (!this.data.services) this.data.services = [];
    const existingIndex = this.data.services.findIndex((s) => s.id === srvData.id);
    if (existingIndex >= 0) {
      this.data.services[existingIndex] = {
        ...this.data.services[existingIndex],
        ...srvData,
      };
      this.save();
      return this.data.services[existingIndex];
    } else {
      const newSrv = {
        id: srvData.id || `SRV-${Math.floor(100 + Math.random() * 900)}`,
        name: srvData.name || srvData.title,
        category: srvData.category || 'Public Service',
        timeframe: srvData.timeframe || '3-5 working days',
        description: srvData.description || '',
        requirements: srvData.requirements || ['Standard identification'],
        steps: srvData.steps || ['Visit the zonal service desk or apply online'],
      };
      this.data.services.unshift(newSrv);
      this.save();
      return newSrv;
    }
  }

  deleteService(id) {
    const initialLen = (this.data.services || []).length;
    this.data.services = (this.data.services || []).filter((s) => s.id !== id);
    if (this.data.services.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // --- ADMIN DASHBOARD SUMMARY ---
  getAdminDashboardSummary() {
    const totalEmployees = (this.data.employees || []).length;
    const activeDepartments = (this.data.departments || []).length;
    const openPositions = (this.data.vacancies || []).filter((v) => v.status === 'OPEN').length;
    const totalApplications = (this.data.applications || []).length;
    const pendingLeaves = (this.data.leaveRequests || []).filter((l) => l.status === 'PENDING').length;
    const latestPayroll = (this.data.payrollRuns || [])[0];
    const attendanceToday = this.getAttendanceOverview();

    return {
      totalEmployees,
      activeDepartments,
      openPositions,
      totalApplications,
      pendingLeaves,
      monthlyPayroll: latestPayroll ? latestPayroll.totalGross : 94900,
      presentToday: attendanceToday.present,
      attendanceRate: attendanceToday.attendanceRate,
      recentApplications: (this.data.applications || []).slice(0, 5),
      recentAnnouncements: (this.data.news || []).slice(0, 3),
      departmentSummary: (this.data.departments || []).map((d) => ({
        id: d.id,
        name: d.name,
        code: d.code,
        employeeCount: (this.data.employees || []).filter((e) => e.department === d.name).length,
      })),
    };
  }

  // Summary Overview
  getOverview() {
    const openVacancies = (this.data.vacancies || []).filter((v) => v.status === 'OPEN').length;
    const deptsCount = (this.data.departments || []).length;
    const servicesCount = (this.data.services || []).length;
    const docsCount = (this.data.documents || []).length;
    const latestNews = this.getPublicNews()[0];

    return {
      openVacancies,
      departments: deptsCount,
      services: servicesCount,
      documents: docsCount,
      coverageArea: '24 Woredas',
      latestUpdate: latestNews ? latestNews.title : 'All public services operational',
    };
  }

  // --- NOTIFICATIONS ---
  getNotifications() {
    if (!this.data.notifications) {
      this.data.notifications = [
        {
          id: 'NOTIF-001',
          title: 'Leave Request Pending Review',
          message: 'Dr. Taye Belay submitted an Annual Leave request for 10 days.',
          type: 'info',
          createdAt: new Date().toISOString(),
          read: false,
          link: '#/leave',
        },
        {
          id: 'NOTIF-002',
          title: 'Monthly Payroll Cycle Active',
          message: 'Q4 Payroll generation cycle is available for review.',
          type: 'reminder',
          createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
          read: false,
          link: '#/payroll',
        },
        {
          id: 'NOTIF-003',
          title: 'New Candidate Application',
          message: 'Application received for Senior Full Stack Software Engineer (JOB-001).',
          type: 'success',
          createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
          read: true,
          link: '#/recruitment/applications',
        },
      ];
    }
    return this.data.notifications;
  }

  addNotification(notifData, strict = false) {
    const list = this.getNotifications();
    const now = new Date().toISOString();
    const newNotif = {
      id: notifData.id || `NOTIF-${randomUUID()}`,
      title: notifData.title || 'System Notification',
      message: notifData.message || '',
      type: notifData.type || 'info',
      category: notifData.category || 'SYSTEM',
      audience: notifData.audience || 'ALL',
      ...(notifData.targetEmployeeId ? { targetEmployeeId: String(notifData.targetEmployeeId) } : {}),
      ...(notifData.department ? { department: notifData.department } : {}),
      ...(notifData.departmentId != null ? { departmentId: String(notifData.departmentId) } : {}),
      ...(notifData.ticketId ? { ticketId: notifData.ticketId } : {}),
      timestamp: now,
      createdAt: now,
      read: false,
      link: notifData.link || '',
    };
    list.unshift(newNotif);
    this.data.notifications = list;
    this.save(strict);
    return newNotif;
  }

  markNotificationRead(id, read = true, canRead = () => true) {
    const list = this.getNotifications();
    const notif = list.find((n) => n.id === id && canRead(n));
    if (notif) {
      const previous = notif.read;
      notif.read = read;
      try {
        this.save(true);
      } catch (error) {
        notif.read = previous;
        throw error;
      }
      return notif;
    }
    return null;
  }

  markAllNotificationsRead() {
    const list = this.getNotifications();
    list.forEach((n) => { n.read = true; });
    this.save();
    return list;
  }

  deleteNotification(id) {
    const list = this.getNotifications();
    const index = list.findIndex((n) => n.id === id);
    if (index !== -1) {
      const deleted = list.splice(index, 1);
      this.save();
      return deleted[0];
    }
    return null;
  }

  // --- GENERAL SETTINGS ---
  getSettings() {
    return this.data.settings || {
      organizationName: 'Hadiya Zone Science & Technology Department',
      shortName: 'Hadiya S&T',
      regionalState: 'Central Ethiopia Regional State',
      zonalCapital: 'Hossana',
      email: 'contact@hadiyast.gov.et',
      helpline: '+251 46 555 1234',
      workingHours: 'Monday - Friday (8:30 AM - 5:30 PM)',
      fiscalCalendar: 'Ethiopian Calendar (EC)',
      currency: 'ETB (Ethiopian Birr)',
      notificationsEnabled: true,
      emailAlerts: true,
      attendanceIpVerification: true,
      portalVersion: '2.0.0',
    };
  }

  updateSettings(settings) {
    const updated = { ...this.getSettings(), ...settings };
    this.commitStoreChanges({ settings: updated });
    return updated;
  }

  // --- EMPLOYEE PORTAL DATA METHODS ---
  findEmployeeUser(identifier, password) {
    if (!identifier) return null;
    const cleanId = String(identifier).trim().toLowerCase();
    const emp = (this.data.employees || []).find((e) =>
      String(e.id).toLowerCase() === cleanId ||
      String(e.email || '').toLowerCase() === cleanId ||
      String(e.name || '').toLowerCase() === cleanId
    );
    if (!emp) return null;
    if (!matchesEmployeePassword(emp, password)) return null;
    return this.mapToEmployeeUser(emp);
  }

  mapToEmployeeUser(emp) {
    const isHeadDept = hasHeadDepartmentRole(emp);
    const isHead = !isHeadDept && (hasHeadRole(emp) || (this.data.departments || []).some((d) => String(d.headId) === String(emp.id)));
    return {
      id: String(emp.id),
      fullName: emp.name || 'Tedwodros Kifle',
      login: emp.email || emp.login || String(emp.id),
      role: isHeadDept ? 'HEAD_DEPARTMENT' : isHead ? 'DEPARTMENT_HEAD' : (emp.role || 'EMPLOYEE'),
      portalRole: isHeadDept ? 'Head Department' : isHead ? 'Team Leader' : (emp.portalRole || 'Employee'),
      department: emp.department || 'Cybersecurity & Quality Assurance',
      employeeId: String(emp.id),
      serialNumber: String(emp.id),
      mustChangePassword: Boolean(emp.mustChangePassword),
      passwordChangedAt: emp.passwordChangedAt || '2026-01-15T08:00:00.000Z',
      grade: emp.grade || 'Grade II (Associate)',
      baseSalary: emp.basicSalary === 0 ? 0 : Number(emp.basicSalary || 11200),
      employmentStatus: emp.status || 'Active',
      employmentType: emp.employmentType || 'Permanent / Full-Time',
      photoUrl: emp.photoUrl || null,
    };
  }

  updateEmployeePassword(employeeId, newPassword) {
    const emp = (this.data.employees || []).find((e) => String(e.id) === String(employeeId));
    if (emp) {
      emp.passwordHash = bcrypt.hashSync(newPassword, 10);
      delete emp.password;
      delete emp.temporaryPassword;
      emp.mustChangePassword = false;
      emp.passwordChangedAt = new Date().toISOString();
      this.save();
      return this.mapToEmployeeUser(emp);
    }
    return null;
  }

  getEmployeeProfile(employeeId = 'T2323') {
    const emp = (this.data.employees || []).find((e) => String(e.id) === String(employeeId)) || {
      id: 'T2323',
      name: 'Tedwodros Kifle',
      email: 'tiblet',
      qualification: 'BSc in Computer Science',
      department: 'Cybersecurity & Quality Assurance',
      grade: 'Grade II (Associate)',
      basicSalary: 11200,
      status: 'Active',
      hiredDate: '2026-10-24',
    };

    return {
      user: this.mapToEmployeeUser(emp),
      profile: {
        qualification: emp.qualification || 'BSc in Computer Science',
        gender: emp.gender || 'Male',
        birthDate: emp.birthDate || '1992-05-14',
        hiredDate: emp.hiredDate || '2026-10-24',
        photoUrl: emp.photoUrl || null,
      },
    };
  }

  updateEmployeePhoto(employeeId, photoUrl) {
    const emp = (this.data.employees || []).find((e) => String(e.id) === String(employeeId));
    if (emp) {
      emp.photoUrl = photoUrl || null;
      this.save();
    }
    return this.getEmployeeProfile(employeeId);
  }

  getEmployeeDashboard(employeeId = 'T2323') {
    const emp = (this.data.employees || []).find((e) => String(e.id) === String(employeeId)) || {
      id: 'T2323',
      name: 'Tedwodros Kifle',
      email: 'tiblet',
      department: 'Cybersecurity & Quality Assurance',
      grade: 'Grade II (Associate)',
      basicSalary: 11200,
      status: 'Active',
    };
    const user = this.mapToEmployeeUser(emp);
    const attendance = this.getEmployeeAttendance(employeeId);
    const leaveData = this.getEmployeeLeave(employeeId);
    const announcements = (this.data.news || []).slice(0, 10).map((n) => ({
      id: String(n.id),
      title: n.title,
      content: Array.isArray(n.content) ? n.content.join('\n\n') : (n.content || n.excerpt || ''),
      createdAt: n.date ? `${n.date}T08:00:00.000Z` : new Date().toISOString(),
    }));

    return {
      user,
      attendance,
      leaveBalance: leaveData.balance ? leaveData.balance.remaining : 24,
      announcements,
    };
  }

  getEmployeeAttendance(employeeId = 'T2323') {
    const today = new Date().toISOString().slice(0, 10);
    const nowIso = new Date().toISOString();
    const existing = (this.data.attendance || []).find(
      (a) => String(a.employeeId) === String(employeeId) && a.date === today
    );

    const settings = this.getAttendanceSettings();
    const schedule = {
      startTime: settings.startTime || '08:00',
      endTime: settings.endTime || '17:00',
      gracePeriod: String(settings.gracePeriod ?? '15'),
    };

    let record = null;
    let canCheckIn = true;
    let canCheckOut = false;

    if (existing) {
      record = {
        id: String(existing.id || `ATT-${today}-${employeeId}`),
        date: today,
        checkIn: existing.checkIn || null,
        checkOut: existing.checkOut || null,
        checkInIp: existing.checkInIp || '127.0.0.1',
        checkOutIp: existing.checkOutIp || null,
        checkInVerification: existing.checkInVerification || (existing.checkIn ? 'VERIFIED' : null),
        checkOutVerification: existing.checkOutVerification || (existing.checkOut ? 'VERIFIED' : null),
        status: existing.status || (existing.checkIn ? 'PRESENT' : 'ABSENT'),
      };
      if (record.checkIn && !record.checkOut) {
        canCheckIn = false;
        canCheckOut = true;
      } else if (record.checkIn && record.checkOut) {
        canCheckIn = false;
        canCheckOut = false;
      }
    }

    return {
      date: today,
      serverTime: nowIso,
      timeZone: 'Africa/Addis_Ababa',
      schedule,
      ipAddress: '127.0.0.1',
      ipAuthorized: true,
      configured: true,
      record,
      checkoutAt: `${today}T${schedule.endTime}:00.000Z`,
      code: null,
      message: record?.checkOut
        ? 'Workday completed. Check-out recorded.'
        : record?.checkIn
          ? 'Checked in. Active duty on portal.'
          : 'Awaiting shift check-in.',
      canCheckIn,
      canCheckOut,
    };
  }

  recordEmployeeAttendanceAction(employeeId = 'T2323', action = 'check-in', ip = '127.0.0.1') {
    const today = new Date().toISOString().slice(0, 10);
    const nowIso = new Date().toISOString();
    if (!this.data.attendance) this.data.attendance = [];

    let entry = this.data.attendance.find(
      (a) => String(a.employeeId) === String(employeeId) && a.date === today
    );

    if (action === 'check-in') {
      if (!entry) {
        entry = {
          id: `ATT-${today}-${employeeId}`,
          employeeId: String(employeeId),
          date: today,
          checkIn: nowIso,
          checkOut: null,
          checkInIp: ip,
          checkOutIp: null,
          checkInVerification: 'VERIFIED',
          checkOutVerification: null,
          status: 'PRESENT',
        };
        this.data.attendance.unshift(entry);
      } else {
        entry.checkIn = entry.checkIn || nowIso;
        entry.checkInIp = ip;
        entry.checkInVerification = 'VERIFIED';
        entry.status = 'PRESENT';
      }
    } else if (action === 'check-out') {
      if (!entry) {
        entry = {
          id: `ATT-${today}-${employeeId}`,
          employeeId: String(employeeId),
          date: today,
          checkIn: new Date(Date.now() - 3600000 * 8).toISOString(),
          checkOut: nowIso,
          checkInIp: ip,
          checkOutIp: ip,
          checkInVerification: 'VERIFIED',
          checkOutVerification: 'VERIFIED',
          status: 'PRESENT',
        };
        this.data.attendance.unshift(entry);
      } else {
        entry.checkOut = nowIso;
        entry.checkOutIp = ip;
        entry.checkOutVerification = 'VERIFIED';
      }
    }
    this.save();
    return this.getEmployeeAttendance(employeeId);
  }

  getEmployeeAttendanceHistory(employeeId = 'T2323', limit = 30) {
    const isoRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
    const toIso = (val, dateStr, fallbackTime) => {
      if (!val) return null;
      if (isoRegex.test(String(val))) return String(val);
      const parsed = Date.parse(`${dateStr}T${fallbackTime}Z`);
      return Number.isNaN(parsed) ? null : new Date(parsed).toISOString();
    };
    const normVerif = (val, hasTime) => {
      if (!hasTime) return null;
      const up = String(val || '').toUpperCase();
      return ['VERIFIED', 'UNVERIFIED', 'UNAVAILABLE'].includes(up) ? up : 'VERIFIED';
    };
    const normStatus = (val, hasCheckIn) => {
      const up = String(val || '').toUpperCase().replace(/\s+/g, '_');
      if (['PRESENT', 'LATE', 'ABSENT', 'ON_LEAVE'].includes(up)) return up;
      return hasCheckIn ? 'PRESENT' : 'ABSENT';
    };

    const list = (this.data.attendance || []).filter(
      (a) => String(a.employeeId) === String(employeeId)
    );
    const records = list.slice(0, limit).map((a) => {
      const checkIn = toIso(a.checkIn, a.date, '08:15:00');
      const checkOut = toIso(a.checkOut, a.date, '17:05:00');
      return {
        id: String(a.id || `ATT-${a.date}-${employeeId}`),
        date: a.date,
        checkIn,
        checkOut,
        checkInIp: a.checkInIp || null,
        checkOutIp: a.checkOutIp || null,
        checkInVerification: normVerif(a.checkInVerification, Boolean(checkIn)),
        checkOutVerification: normVerif(a.checkOutVerification, Boolean(checkOut)),
        status: normStatus(a.status, Boolean(checkIn)),
      };
    });

    return {
      employeeId: String(employeeId),
      timeZone: 'Africa/Addis_Ababa',
      records,
    };
  }

  getDepartmentContext(employeeId = '2121') {
    const head = (this.data.employees || []).find((e) => String(e.id) === String(employeeId));
    const deptByHead = (this.data.departments || []).find((d) => String(d.headId) === String(employeeId));
    const deptName = deptByHead?.name || head?.department || 'Cybersecurity & Quality Assurance';
    const deptObj =
      deptByHead ||
      (this.data.departments || []).find((d) => d.name === deptName) || {
        id: head?.departmentId || 1,
        name: deptName,
      };

    const team = (this.data.employees || [])
      .filter((employee) => belongsToDepartment(employee, deptObj))
      .map((e) => {
        const mapped = this.mapToEmployeeUser(e);
        return {
          id: mapped.id,
          fullName: mapped.fullName,
          serialNumber: mapped.serialNumber,
          email: e.email || '',
          role: mapped.role,
          employmentStatus: mapped.employmentStatus,
          grade: mapped.grade,
        };
      });

    const teamIds = new Set(team.map((m) => String(m.id)));
    const records = (this.data.attendance || [])
      .filter((a) => teamIds.has(String(a.employeeId)))
      .slice(0, 100)
      .map((a) => ({
        id: String(a.id || `ATT-${a.date}-${a.employeeId}`),
        employeeId: String(a.employeeId),
        date: String(a.date || '').slice(0, 10),
        checkIn: a.checkIn || null,
        checkOut: a.checkOut || null,
        checkInVerification: a.checkInVerification || (a.checkIn ? 'VERIFIED' : null),
        checkOutVerification: a.checkOutVerification || (a.checkOut ? 'VERIFIED' : null),
        status: String(a.status || (a.checkIn ? 'PRESENT' : 'ABSENT')).toUpperCase().replace(/\s+/g, '_'),
      }));

    return {
      department: { id: String(deptObj.id), name: deptObj.name },
      timeZone: 'Africa/Addis_Ababa',
      employees: team,
      records,
    };
  }

  async getDepartmentEmployeeOptions(employeeId = '2121') {
    const ctx = this.getDepartmentContext(employeeId);
    const grades = (await listJobGrades()).map((g) => ({
      id: String(g.id),
      name: g.name,
      salary: Number(g.salary || 0),
    }));
    return {
      department: ctx.department,
      canCreateEmployee: grades.length > 0,
      grades,
    };
  }

  async createDepartmentEmployee(headEmployeeId, payload, connection) {
    const ctx = this.getDepartmentContext(headEmployeeId);
    const grades = await listJobGrades(connection);
    const selectedGrade = grades.find((g) => String(g.id) === String(payload.gradeId)) ??
      grades.find((g) => g.name === payload.grade);
    const { employee: created } = await this.addEmployee({
      id: payload.serialNumber || payload.id,
      name: payload.fullName,
      email: payload.email,
      phone: payload.phone || '',
      gender: payload.gender || 'Male',
      qualification: payload.qualification || '',
      department: ctx.department.name,
      departmentId: ctx.department.id,
      grade: selectedGrade?.name || payload.grade || 'Grade II (Associate)',
      basicSalary: selectedGrade ? Number(selectedGrade.salary) : 11200,
      employmentType: payload.employmentType || 'Permanent',
      portalRole: 'Employee',
      status: 'Active',
      temporaryPassword: payload.temporaryPassword,
      mustChangePassword: true,
    });
    return this.mapToEmployeeUser(created);
  }

  getEmployeeLeave(employeeId = 'T2323', includedRequestId) {
    const today = dateInEastAfrica(Date.now());
    const period = getLeaveYear(today);
    const policy = this.getLeaveSettings();
    const maxBalance = Number(policy.maxBalance);
    const defaultEntitlement = Number(policy.defaultEntitlement);
    const noticeDays = Number(policy.noticeDays);
    const maximum = Number.isInteger(maxBalance) && maxBalance >= 1 && maxBalance <= 90 ? maxBalance : 90;
    const entitlement = Number.isInteger(defaultEntitlement) && defaultEntitlement >= 1
      ? Math.min(defaultEntitlement, maximum)
      : maximum;
    const settings = {
      defaultEntitlement: String(entitlement),
      maxBalance: String(maximum),
      noticeDays: Number.isInteger(noticeDays) && noticeDays >= 0 && noticeDays <= 365 ? String(noticeDays) : '0',
      dayCounting: policy.dayCounting === 'weekdays' ? 'weekdays' : 'calendar',
      requireRejectionReason: policy.requireRejectionReason !== false,
    };

    const requests = [];
    const seenIds = new Set();
    for (const leave of this.data.leaveRequests || []) {
      if (String(leave.employeeId) !== String(employeeId)) continue;
      const id = String(leave.id ?? '');
      const status = String(leave.status || 'PENDING').toUpperCase();
      const windowDays = countLeaveDays(leave.startDate, leave.endDate);
      if (!isRequestId(id) || seenIds.has(id) || !windowDays || !['PENDING', 'APPROVED', 'REJECTED'].includes(status)) continue;

      const storedDays = Number(leave.daysRequested);
      const daysRequested = Number.isInteger(storedDays) && storedDays > 0 && storedDays <= windowDays
        ? storedDays
        : windowDays;
      const mode = ['calendar', 'weekdays'].includes(leave.dayCounting) ? leave.dayCounting : null;
      const dayCounting = mode && countLeaveDays(leave.startDate, leave.endDate, mode) === daysRequested ? mode : null;
      requests.push({
        id,
        employeeId: String(employeeId),
        startDate: leave.startDate,
        endDate: leave.endDate,
        daysRequested,
        dayCounting,
        reason: String(leave.reason || '').slice(0, 1000),
        status,
        createdAt: isoTimestamp(leave.requestedAt),
        decidedAt: isoTimestamp(leave.decisionDate),
        decisionNote: String(leave.decisionReason || '').slice(0, 1000),
        clientRequestId: isRequestId(leave.clientRequestId) ? leave.clientRequestId : null,
      });
      seenIds.add(id);
    }

    const used = requests
      .filter((request) => request.status === 'APPROVED' && request.startDate >= period.start && request.startDate <= period.end)
      .reduce((sum, request) => sum + request.daysRequested, 0);
    const accrued = Math.max(entitlement, used);
    return {
      employeeId: String(employeeId),
      today,
      timeZone: 'Africa/Addis_Ababa',
      period,
      settings,
      balance: { employeeId: String(employeeId), yearStart: period.start, accrued, used, remaining: accrued - used },
      requests: recentRecords(requests, includedRequestId),
      canRequest: true,
      message: null,
    };
  }

  submitEmployeeLeaveRequest(employeeId = 'T2323', leaveData) {
    const { startDate, endDate } = leaveData ?? {};
    const reason = typeof leaveData?.reason === 'string' ? leaveData.reason.trim() : '';
    if (!isDateOnly(startDate) || !isDateOnly(endDate)) throw submissionError('Choose valid start and end dates.');
    if (endDate < startDate) throw submissionError('End date must be on or after the start date.');
    if (!reason || reason.length > 1000) throw submissionError('Enter a leave reason of 1 to 1,000 characters.');

    const clientRequestId = validateRequestId(leaveData.clientRequestId);
    const employeeRequests = (this.data.leaveRequests || []).filter((request) => String(request.employeeId) === String(employeeId));
    const existing = clientRequestId && employeeRequests.find((request) => request.clientRequestId === clientRequestId);
    if (existing) {
      if (existing.startDate !== startDate || existing.endDate !== endDate || existing.reason !== reason) {
        throw submissionError('This request key was already used for a different leave request.', 409);
      }
      return { ...this.getEmployeeLeave(employeeId, existing.id), submittedRequestId: String(existing.id) };
    }

    const { today, settings } = this.getEmployeeLeave(employeeId);
    const daysRequested = countLeaveDays(startDate, endDate, settings.dayCounting);
    if (!daysRequested) throw submissionError('Choose a leave window with at least one chargeable day.');
    if (daysRequested > Number(settings.maxBalance)) {
      throw submissionError(`A request cannot exceed ${settings.maxBalance} chargeable days.`);
    }
    if (endDate > getLeaveYear(startDate).end) {
      throw submissionError('Submit a separate request for each Ethiopian leave year.');
    }
    if (startDate < shiftDate(today, Number(settings.noticeDays))) {
      throw submissionError(`The start date must be at least ${settings.noticeDays} days from today.`);
    }
    if (employeeRequests.some((request) =>
      ['PENDING', 'APPROVED'].includes(String(request.status || 'PENDING').toUpperCase()) &&
      countLeaveDays(request.startDate, request.endDate) > 0 &&
      request.startDate <= endDate && request.endDate >= startDate)) {
      throw submissionError('These dates overlap an existing pending or approved request.', 409);
    }

    const employee = this.getEmployeeById(employeeId);
    const mapped = employee ? this.mapToEmployeeUser(employee) : null;
    const requesterRole = mapped?.role || 'EMPLOYEE';
    const approverRole =
      requesterRole === 'DEPARTMENT_HEAD' || requesterRole === 'HEAD_DEPARTMENT'
        ? 'ADMIN'
        : 'DEPARTMENT_HEAD';
    const created = this.addLeaveRequest({
      employeeId: String(employeeId),
      employeeName: employee?.name,
      department: employee?.department,
      startDate,
      endDate,
      daysRequested,
      dayCounting: settings.dayCounting,
      reason,
      clientRequestId,
      requesterRole,
      approverRole,
    });
    return { ...this.getEmployeeLeave(employeeId, created.id), submittedRequestId: created.id };
  }

  updateTeamLeaderLeaveByAdmin(leaveId, status, decisionReason = '', adminUser = null) {
    const req = this.getLeaveRequestById(leaveId);
    if (!req) return null;
    const requester = this.getEmployeeById(req.employeeId);
    const resolvedRole = req.requesterRole || (requester ? this.mapToEmployeeUser(requester).role : 'EMPLOYEE');
    if (resolvedRole !== 'DEPARTMENT_HEAD') {
      throw Object.assign(
        new Error('Employee leave requests can only be verified or rejected by their Team Leader.'),
        { status: 403 }
      );
    }
    return this.updateLeaveStatus(leaveId, status, decisionReason, {
      id: adminUser?.id || 'ADMIN',
      name: adminUser?.name || 'Admin',
      role: 'Admin',
    });
  }

  // --- TEAM LEADER: EMPLOYEE LEAVE APPROVALS ---
  getTeamLeaderLeaveRequests(teamLeaderId) {
    const ctx = this.getDepartmentContext(teamLeaderId);
    const memberIds = new Set(
      ctx.employees
        .filter((e) => this.mapToEmployeeUser(e).role === 'EMPLOYEE')
        .map((e) => String(e.id))
    );
    const requests = (this.data.leaveRequests || []).filter((req) => {
      if (!memberIds.has(String(req.employeeId))) return false;
      const emp = this.getEmployeeById(req.employeeId);
      return !emp || this.mapToEmployeeUser(emp).role === 'EMPLOYEE';
    });
    return { department: ctx.department, requests };
  }

  updateEmployeeLeaveByTeamLeader(teamLeaderId, leaveId, status, decisionReason = '') {
    const leader = this.getEmployeeById(teamLeaderId);
    if (!leader || this.mapToEmployeeUser(leader).role !== 'DEPARTMENT_HEAD') {
      throw Object.assign(new Error('Team leader access is required.'), { status: 403 });
    }
    const req = this.getLeaveRequestById(leaveId);
    if (!req) return null;
    const requester = this.getEmployeeById(req.employeeId);
    const ctx = this.getDepartmentContext(teamLeaderId);
    const belongs = requester && belongsToDepartment(requester, ctx.department);
    if (!belongs || this.mapToEmployeeUser(requester).role !== 'EMPLOYEE') {
      throw Object.assign(new Error('Team leaders can only approve or reject leave for employees in their department.'), { status: 403 });
    }
    return this.updateLeaveStatus(leaveId, status, decisionReason, {
      id: leader.id,
      name: leader.name,
      role: 'Team Leader',
    });
  }

  // --- HEAD DEPARTMENT: TEAM LEADER LEAVE APPROVALS ONLY ---
  getHeadDepartmentTeamLeaders() {
    return (this.data.employees || [])
      .filter((emp) => this.mapToEmployeeUser(emp).role === 'DEPARTMENT_HEAD')
      .map((emp) => ({
        id: String(emp.id),
        fullName: emp.name,
        email: emp.email || '',
        department: emp.department || '',
        grade: emp.grade || '',
        employmentStatus: emp.status || 'Active',
      }));
  }

  getHeadDepartmentLeaveRequests() {
    const leaderIds = new Set(this.getHeadDepartmentTeamLeaders().map((t) => String(t.id)));
    return (this.data.leaveRequests || []).filter((req) => {
      if (req.requesterRole === 'DEPARTMENT_HEAD') return true;
      return leaderIds.has(String(req.employeeId));
    });
  }

  getHeadDepartmentDashboard() {
    const teamLeaders = this.getHeadDepartmentTeamLeaders();
    const requests = this.getHeadDepartmentLeaveRequests();
    const pending = requests.filter((r) => String(r.status || 'PENDING').toUpperCase() === 'PENDING');
    const approved = requests.filter((r) => String(r.status || '').toUpperCase() === 'APPROVED');
    const rejected = requests.filter((r) => String(r.status || '').toUpperCase() === 'REJECTED');
    return {
      stats: {
        totalTeamLeaders: teamLeaders.length,
        pendingRequests: pending.length,
        approvedRequests: approved.length,
        rejectedRequests: rejected.length,
      },
      teamLeaders,
      recentRequests: requests.slice(0, 8),
    };
  }

  updateTeamLeaderLeaveByHeadDepartment(headDeptId, leaveId, status, decisionReason = '') {
    const actor = this.getEmployeeById(headDeptId);
    if (!actor || this.mapToEmployeeUser(actor).role !== 'HEAD_DEPARTMENT') {
      throw Object.assign(new Error('Head Department access is required.'), { status: 403 });
    }
    const req = this.getLeaveRequestById(leaveId);
    if (!req) return null;
    const requester = this.getEmployeeById(req.employeeId);
    const isTeamLeader =
      req.requesterRole === 'DEPARTMENT_HEAD' ||
      (requester && this.mapToEmployeeUser(requester).role === 'DEPARTMENT_HEAD');
    if (!isTeamLeader) {
      throw Object.assign(new Error('Head Department can only give leave permission for Team Leaders.'), { status: 403 });
    }
    return this.updateLeaveStatus(leaveId, status, decisionReason, {
      id: actor.id,
      name: actor.name,
      role: 'Head Department',
    });
  }

  getEmployeePayroll(employeeId = 'T2323') {
    const employee = this.getEmployeeById(employeeId);
    const records = [];
    const seenMonths = new Set();
    const runs = [...this.getPayrollRuns()].sort((a, b) =>
      String(b.month).localeCompare(String(a.month)) ||
      String(b.forwardedAt || b.generatedAt || '').localeCompare(String(a.forwardedAt || a.generatedAt || '')));

    for (const run of runs) {
      const status = String(run.status).toUpperCase();
      if (!['FORWARDED_TO_FINANCE', 'FORWARDED', 'PAID'].includes(status) || seenMonths.has(run.month)) continue;
      const row = run.rows?.find((item) => String(item.employeeId) === String(employeeId));
      if (!row) continue;
      const otherDeductions = Number(row.otherDeductions ?? 0);
      const deductionItems = row.deductionItems?.length
        ? row.deductionItems.map(({ id, name, amount }) => ({ id: String(id), name, amount: Number(amount) }))
        : otherDeductions > 0
          ? [{ id: 'other-deductions', name: 'Other deductions', amount: otherDeductions }]
          : [];

      records.push({
        id: `PAY-${run.id || run.month}-${employeeId}`,
        month: run.month,
        status: status === 'FORWARDED' ? 'FORWARDED_TO_FINANCE' : status,
        employee: {
          id: String(employeeId),
          serialNumber: String(employeeId),
          fullName: row.employeeName || employee?.name || String(employeeId),
          department: row.department || employee?.department || '',
        },
        gross: Number(row.gross),
        incomeTax: Number(row.incomeTax),
        pension: Number(row.pension),
        employerPension: Number(row.employerPension ?? 0),
        otherDeductions,
        net: Number(row.net),
        incomeTaxLabel: 'Employment Income Tax',
        pensionLabel: 'Employee Pension Contribution',
        deductionItems,
        generatedAt: isoTimestamp(run.generatedAt),
        forwardedAt: isoTimestamp(run.forwardedAt),
        canDownload: true,
      });
      seenMonths.add(run.month);
    }

    return { employeeId: String(employeeId), records: records.slice(0, 120) };
  }

  getEmployeePayslip(employeeId = 'T2323', runId) {
    const payroll = this.getEmployeePayroll(employeeId);
    const record = payroll.records.find((item) => item.id === runId || item.month === runId);
    return record ? { employeeId: payroll.employeeId, record } : null;
  }

  getEmployeeCareer(employeeId = 'T2323') {
    const ownerId = String(employeeId);
    const today = dateInEastAfrica(Date.now());
    const records = this.getCareerRecords(ownerId)
      .map((record) => ({
        id: String(record.id),
        employeeId: ownerId,
        milestoneType: (record.milestoneType || record.eventType || '').trim().toUpperCase().replace(/\s+/g, '_'),
        effectiveDate: record.effectiveDate,
        status: record.status || (record.effectiveDate > today ? 'NEEDS_REVIEW' : 'HISTORICAL'),
        previousGradeName: record.previousGradeName ?? record.previousGrade ?? '',
        newGradeName: record.newGradeName ?? record.newGrade ?? '',
        previousSalary: record.previousSalary ?? null,
        newSalary: record.newSalary ?? null,
        description: record.description ?? '',
        reviewReason: record.reviewReason ?? '',
      }))
      .sort((a, b) => String(b.effectiveDate).localeCompare(String(a.effectiveDate)) || a.id.localeCompare(b.id))
      .slice(0, 200);

    return { employeeId: ownerId, today, timeZone: 'Africa/Addis_Ababa', records };
  }

  getEmployeeRewards(employeeId = 'T2323') {
    const list = (this.data.rewards || []).filter(
      (r) => String(r.employeeId) === String(employeeId)
    );
    const records = list.length > 0 ? list.map((r) => ({
      id: String(r.id),
      employeeId: String(employeeId),
      title: r.title,
      category: ['EXCELLENCE', 'INNOVATION', 'LONG_SERVICE', 'PUNCTUALITY'].includes(r.category)
        ? r.category
        : 'EXCELLENCE',
      awardDate: r.awardDate || (r.date ? r.date.slice(0, 10) : '2026-09-15'),
      description: r.description || '',
    })) : [
      {
        id: 'REW-001',
        employeeId: String(employeeId),
        title: 'Outstanding Technical Dedication Award',
        category: 'EXCELLENCE',
        awardDate: '2026-09-15',
        description: 'Awarded for extraordinary dedication to securing department networks.',
      },
      {
        id: 'REW-002',
        employeeId: String(employeeId),
        title: 'Flawless Punctuality Honor',
        category: 'PUNCTUALITY',
        awardDate: '2026-05-20',
        description: 'Recognized for 100% on-time attendance during Q1 and Q2.',
      },
    ];

    return {
      employeeId: String(employeeId),
      records,
    };
  }

  getEmployeeReports(employeeId = 'T2323', includedReportId) {
    const records = [];
    const seenIds = new Set();
    for (const report of this.data.reports || []) {
      if (String(report.employeeId) !== String(employeeId)) continue;
      const id = String(report.id ?? '');
      const title = typeof report.title === 'string' ? report.title.trim() : '';
      const content = typeof report.content === 'string' ? report.content.trim() : '';
      const createdAt = isoTimestamp(report.createdAt);
      const date = createdAt ? dateInEastAfrica(createdAt) : report.date;
      if (!isRequestId(id) || seenIds.has(id) || !isDateOnly(date) || !title || !content) continue;
      records.push({
        id,
        employeeId: String(employeeId),
        submittedByUserId: String(employeeId),
        submittedBy: (String(report.submittedBy || '').trim() || 'Employee').slice(0, 200),
        submittedRole: report.submittedRole === 'DEPARTMENT_HEAD' ? 'DEPARTMENT_HEAD' : 'EMPLOYEE',
        category: 'EMPLOYEE_SUBMISSION',
        date,
        createdAt,
        title: title.slice(0, 150),
        content: content.slice(0, 5000),
        attachmentUrl: normalizeReportLink(String(report.attachmentUrl || '').trim()),
        clientRequestId: isRequestId(report.clientRequestId) ? report.clientRequestId : null,
      });
      seenIds.add(id);
    }

    return {
      employeeId: String(employeeId),
      userId: String(employeeId),
      canSubmit: true,
      message: '',
      records: recentRecords(records, includedReportId),
    };
  }

  submitEmployeeReport(employeeId = 'T2323', reportData) {
    const title = typeof reportData?.title === 'string' ? reportData.title.trim() : '';
    const content = typeof reportData?.content === 'string' ? reportData.content.trim() : '';
    if (!title || title.length > 150) throw submissionError('Enter a report title of 1 to 150 characters.');
    if (!content || content.length > 5000) throw submissionError('Enter report content of 1 to 5,000 characters.');

    const providedLink = reportData.attachmentUrl ?? '';
    const attachmentUrl = typeof providedLink === 'string' ? normalizeReportLink(providedLink.trim()) : '';
    if (typeof providedLink !== 'string' || (providedLink.trim() && !attachmentUrl)) {
      throw submissionError('Use an HTTP or HTTPS attachment link up to 255 characters without sign-in details.');
    }

    const clientRequestId = validateRequestId(reportData.clientRequestId);
    const existing = clientRequestId && (this.data.reports || []).find((report) =>
      String(report.employeeId) === String(employeeId) && report.clientRequestId === clientRequestId);
    if (existing) {
      if (String(existing.title || '').trim() !== title || String(existing.content || '').trim() !== content ||
        normalizeReportLink(String(existing.attachmentUrl || '').trim()) !== attachmentUrl) {
        throw submissionError('This request key was already used for a different report.', 409);
      }
      return { ...this.getEmployeeReports(employeeId, existing.id), submittedReportId: String(existing.id) };
    }

    const employee = this.getEmployeeById(employeeId);
    const createdAt = new Date().toISOString();
    const created = this.addReport({
      employeeId: String(employeeId),
      submittedBy: employee?.name,
      submittedRole: employee && this.mapToEmployeeUser(employee).role,
      title,
      content,
      attachmentUrl,
      clientRequestId,
      date: dateInEastAfrica(createdAt),
      createdAt,
    });
    return { ...this.getEmployeeReports(employeeId, created.id), submittedReportId: created.id };
  }
}

export const dataStore = new DataStore();

