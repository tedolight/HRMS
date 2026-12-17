import { isDeepStrictEqual } from "node:util";

const identity = (value) => value;
const field = (column, write, read = identity) => ({ column, write, read });
const text = (column, limit = Infinity, fallback = null) =>
  field(column, (value) => {
    if (value == null) return fallback;
    const result = String(value);
    if (result.length <= limit) return result;
    return Array.from(result.slice(0, limit * 2))
      .slice(0, limit)
      .join("");
  });
const id = (column = "id") =>
  field(column, (value) => (value == null ? null : String(value)));
const integer = (column, fallback = null) =>
  field(column, (value) => {
    const number = Number(value);
    return value != null &&
      Number.isInteger(number) &&
      number >= -2147483648 &&
      number <= 2147483647
      ? number
      : fallback;
  });
const decimal = (column, scale = 12, fallback = null) =>
  field(
    column,
    (value) => {
      const number = Number(value);
      const rounded = Math.round(number * 100) / 100;
      return value != null &&
        Number.isFinite(rounded) &&
        Math.abs(rounded) < 10 ** (scale - 2)
        ? rounded
        : fallback;
    },
    (value) => (value == null ? null : Number(value)),
  );
const flag = (column) =>
  field(column, (value) => Number(Boolean(value)), Boolean);
const json = (column, fallback = null) =>
  field(
    column,
    (value) => {
      return value == null && fallback == null
        ? null
        : JSON.stringify(value ?? fallback);
    },
    parseJson,
  );

export function parseJson(value) {
  return typeof value === "string" ? JSON.parse(value) : value;
}

function dateString(value) {
  if (typeof value !== "string") return null;
  const input = /^\d{4}$/.test(value) ? `${value}-01-01` : value.slice(0, 10);
  const date = new Date(`${input}T00:00:00Z`);
  return Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === input
    ? input
    : null;
}

const day = (column, required = false) =>
  field(
    column,
    (value) => dateString(value) ?? (required ? "1900-01-01" : null),
  );
const instant = (column, restricted = false) =>
  field(
    column,
    (value) => {
      if (typeof value !== "string") return null;
      const timestamp = Date.parse(value);
      if (
        !Number.isFinite(timestamp) ||
        (restricted && (timestamp < 1000 || timestamp > 2147483647000))
      )
        return null;
      return new Date(timestamp).toISOString().slice(0, 19).replace("T", " ");
    },
    (value) => (value == null ? null : `${value.replace(" ", "T")}.000Z`),
  );

function status(column, values, fallback, aliases = {}) {
  return field(column, (value) => {
    const key = String(value).toUpperCase().replace(/\s+/g, "_");
    return (
      values.find(
        (item) =>
          item.toUpperCase().replace(/\s+/g, "_") === (aliases[key] || key),
      ) || fallback
    );
  });
}

function table(name, fields, { key = ["id"], singleton = false } = {}) {
  return { name, fields, key, singleton };
}

export const employeeColumns = {
  department_id: "VARCHAR(50) NULL",
  password_hash: "VARCHAR(60) NULL",
  password_changed_at: "VARCHAR(64) NULL",
  must_change_password: "TINYINT(1) NULL",
  role: "VARCHAR(50) NULL",
  portal_role: "VARCHAR(50) NULL",
};

export const portalTables = {
  employees: table("employees", {
    id: id(),
    name: text("name", 150, ""),
    email: text("email", 150, ""),
    department: text("department", 150, ""),
    departmentId: text("department_id", 50),
    grade: text("grade", 100, ""),
    basicSalary: decimal("basic_salary", 12, 0),
    status: status(
      "status",
      ["Active", "Inactive", "On Leave", "Onboarding"],
      "Active",
    ),
    hiredDate: day("hired_date", true),
    qualification: text("qualification", 200),
    role: text("role", 50),
    portalRole: text("portal_role", 50),
    passwordHash: text("password_hash", 60),
    passwordChangedAt: text("password_changed_at", 64),
    mustChangePassword: flag("must_change_password"),
  }),
  departments: table("departments", {
    id: id(),
    name: text("name", 150, ""),
    code: text("code", 20, ""),
    icon: text("icon", 50),
    description: text("description"),
    headId: text("head_id", 50),
    status: text("status", 20),
    functions: json("functions"),
    programmes: json("programmes"),
  }),
  attendance: table(
    "attendance",
    {
      employeeId: id("employee_id"),
      employeeName: text("employee_name", 150),
      department: text("department", 150),
      date: day("date", true),
      status: status(
        "status",
        ["Present", "Late", "Absent", "On Leave"],
        "Present",
      ),
      checkIn: instant("check_in"),
      checkOut: instant("check_out"),
      lateMinutes: integer("late_minutes", 0),
      checkInIp: text("check_in_ip", 50),
      checkOutIp: text("check_out_ip", 50),
      checkInVerification: text("check_in_verification", 50),
    },
    { key: ["employeeId", "date"] },
  ),
  attendanceSettings: table(
    "attendance_settings",
    {
      startTime: text("start_time", 10),
      endTime: text("end_time", 10),
      gracePeriod: text("grace_period", 10),
      allowedIps: text("allowed_ips"),
    },
    { singleton: true, key: [] },
  ),
  leaveRequests: table("leave_requests", {
    id: id(),
    employeeId: text("employee_id", 50, ""),
    employeeName: text("employee_name", 150),
    department: text("department", 150),
    startDate: day("start_date", true),
    endDate: day("end_date", true),
    daysRequested: integer("days_requested", 1),
    reason: text("reason"),
    status: status("status", ["PENDING", "APPROVED", "REJECTED"], "PENDING"),
    decisionReason: text("decision_reason"),
    decisionDate: day("decision_date"),
  }),
  payrollRuns: table("payroll_runs", {
    id: id(),
    month: text("month", 10, ""),
    status: status(
      "status",
      ["DRAFT", "FORWARDED_TO_FINANCE", "PAID"],
      "DRAFT",
      { FORWARDED: "FORWARDED_TO_FINANCE" },
    ),
    preparedBy: text("prepared_by", 150),
    totalGross: decimal("total_gross", 14, 0),
    totalNet: decimal("total_net", 14, 0),
    rows: json("rows_data", []),
    policy: json("policy_data"),
    generatedAt: instant("generated_at", true),
    forwardedAt: instant("forwarded_at", true),
  }),
  vacancies: table("vacancies", {
    id: id(),
    title: text("title", 200, ""),
    department: text("department", 150, ""),
    departmentId: integer("department_id"),
    type: text("type", 50),
    level: text("level", 50),
    positions: integer("positions", 1),
    deadline: day("deadline", true),
    status: status("status", ["OPEN", "CLOSED"], "OPEN"),
    description: text("description", Infinity, ""),
    requirements: json("requirements"),
    postedAt: day("posted_at"),
  }),
  applications: table("applications", {
    id: id(),
    jobId: text("job_id", 50, ""),
    jobTitle: text("job_title", 200, ""),
    department: text("department", 150),
    fullName: text("full_name", 150, ""),
    nationalId: text("national_id", 50, ""),
    email: text("email", 150, ""),
    phone: text("phone", 50, ""),
    education: text("education", 100),
    coverNote: text("cover_note"),
    cvUrl: text("cv_url", 255),
    stage: integer("stage", 0),
    status: text("status", 100),
    scheduledDate: text("scheduled_date", 150),
    notes: text("notes"),
    appliedAt: instant("applied_at", true),
  }),
  news: table("news", {
    id: id(),
    title: text("title", 255, ""),
    category: text("category", 100),
    date: day("date", true),
    author: text("author", 150),
    excerpt: text("excerpt"),
    content: json("content"),
    readTime: text("read_time", 50),
  }),
  documents: table("documents", {
    id: id(),
    name: text("name", 255, ""),
    category: text("category", 100),
    type: text("type", 20),
    size: text("size", 50),
    date: day("date", true),
    downloads: integer("downloads", 0),
    description: text("description"),
    downloadUrl: text("download_url", 255),
  }),
  services: table("services", {
    id: id(),
    name: text("name", 255, ""),
    category: text("category", 100),
    timeframe: text("timeframe", 100),
    description: text("description", Infinity, ""),
    requirements: json("requirements"),
    steps: json("steps"),
  }),
  enquiries: table(
    "enquiries",
    {
      ticketId: id("ticket_id"),
      fullName: text("full_name", 150, ""),
      email: text("email", 150, ""),
      phone: text("phone", 50),
      subject: text("subject", 200, ""),
      department: text("department", 150, ""),
      message: text("message", Infinity, ""),
      status: text("status", 50),
      createdAt: instant("created_at", true),
    },
    { key: ["ticketId"] },
  ),
  rewards: table("rewards", {
    id: id(),
    employeeId: text("employee_id", 50, ""),
    employeeName: text("employee_name", 150),
    department: text("department", 150),
    awardTitle: text("award_title", 200, ""),
    category: text("category", 100),
    dateGranted: day("date_granted", true),
    citation: text("citation"),
  }),
  discipline: table("discipline", {
    id: id(),
    employeeId: text("employee_id", 50, ""),
    employeeName: text("employee_name", 150),
    department: text("department", 150),
    offence: text("offence", 255, ""),
    penaltyType: text("penalty_type", 150, ""),
    actionDate: day("action_date", true),
    notes: text("notes"),
  }),
  careerRecords: table("career_records", {
    id: id(),
    employeeId: text("employee_id", 50, ""),
    employeeName: text("employee_name", 150),
    eventType: text("event_type", 50, "Promotion"),
    previousGrade: text("previous_grade", 100),
    newGrade: text("new_grade", 100),
    previousSalary: decimal("previous_salary"),
    newSalary: decimal("new_salary"),
    effectiveDate: day("effective_date", true),
    approvedBy: text("approved_by", 150),
  }),
  reports: table("reports", {
    id: id(),
    title: text("title", 255, ""),
    category: text("category", 100),
    generatedAt: day("generated_at", true),
    format: text("format", 50),
    summary: text("summary"),
  }),
  notifications: table("notifications", {
    id: id(),
    title: text("title", 255, ""),
    message: text("message"),
    audience: text("audience", 32),
    targetEmployeeId: text("target_employee_id", 50),
    read: flag("is_read"),
    createdAt: instant("created_at"),
  }),
};

export function encodeRow(model, record, order) {
  const row = {};
  const preserved = { ...record };
  const omitted = [];
  for (const [property, { column, write, read }] of Object.entries(
    model.fields,
  )) {
    const value = record[property];
    const stored = write(value);
    row[column] = stored;
    if (value === undefined) {
      omitted.push(property);
      delete preserved[property];
    } else if (isDeepStrictEqual(read(stored), value)) {
      delete preserved[property];
    }
  }
  if (model.singleton) row.id = 1;
  row.portal_order = order;
  row.portal_details = JSON.stringify({ preserved, omitted });
  return row;
}

export function decodeRow(model, row) {
  const { preserved, omitted } = parseJson(row.portal_details);
  const record = {};
  for (const [property, { column, read }] of Object.entries(model.fields)) {
    if (!omitted.includes(property)) record[property] = read(row[column]);
  }
  return { ...record, ...preserved };
}
