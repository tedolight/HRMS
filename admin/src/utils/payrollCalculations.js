export const DEFAULT_PAYROLL_POLICY = {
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

export function cents(value) {
  const amount = Number(value) || 0;
  return Math.round(amount * 100);
}

export function calculateIncomeTax(gross, bands = DEFAULT_PAYROLL_POLICY.taxBands) {
  const grossCents = cents(gross);
  const band = bands.find((b) => b.upTo === null || grossCents <= cents(b.upTo));
  if (!band) return 0;
  const taxCents = Math.max(0, Math.round((grossCents * band.rate) / 100) - cents(band.offset));
  return taxCents / 100;
}

export function calculatePayrollRow(employee, policy = DEFAULT_PAYROLL_POLICY) {
  const gross = Number(employee.salary || employee.basicSalary || 0);
  const incomeTax = calculateIncomeTax(gross, policy.taxBands);
  const pension = Math.round((gross * (policy.pensionRate || 7)) / 100);
  const employerPension = Math.round((gross * (policy.employerPensionRate || 11)) / 100);
  const otherDeductions = 0;
  const net = gross - incomeTax - pension - otherDeductions;

  return {
    employeeId: employee.id,
    employeeName: employee.name || `${employee.firstName} ${employee.lastName}`,
    department: employee.department,
    gross,
    incomeTax,
    pension,
    employerPension,
    otherDeductions,
    net,
    deductionItems: [],
  };
}

export function summarizePayroll(run) {
  const totals = {
    gross: 0,
    incomeTax: 0,
    pension: 0,
    employerPension: 0,
    otherDeductions: 0,
    net: 0,
  };

  for (const row of run?.rows || []) {
    for (const key of Object.keys(totals)) {
      totals[key] += Number(row[key]) || 0;
    }
  }

  const totalDeductions = totals.incomeTax + totals.pension + totals.otherDeductions;

  return {
    ...totals,
    totalDeductions,
    employees: run?.rows?.length || 0,
  };
}

export function departmentPayroll(run) {
  const groups = new Map();
  for (const row of run?.rows || []) {
    const dept = row.department || 'Unassigned';
    groups.set(dept, (groups.get(dept) || 0) + (Number(row.gross) || 0));
  }
  return [...groups.entries()].map(([name, amount]) => ({ name, amount }));
}

export function monthLabel(month, short = false) {
  if (!month) return '';
  const date = new Date(`${month}-01T12:00:00Z`);
  return date.toLocaleDateString('en-US', {
    month: short ? 'short' : 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function currentPayrollMonth(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en', {
    year: 'numeric',
    month: '2-digit',
    timeZone: 'Africa/Addis_Ababa',
  }).formatToParts(date);
  const year = parts.find((part) => part.type === 'year').value;
  const month = parts.find((part) => part.type === 'month').value;
  return `${year}-${month}`;
}

export function payrollMonthOptions(currentMonth, savedMonths = []) {
  const [year, month] = currentMonth.split('-').map(Number);
  const recentMonths = Array.from({ length: 12 }, (_, offset) =>
    new Date(Date.UTC(year, month - 1 - offset, 1)).toISOString().slice(0, 7)
  );
  return [...new Set([...recentMonths, ...savedMonths.filter((value) => /^\d{4}-(0[1-9]|1[0-2])$/.test(value))])]
    .sort().reverse();
}

export function filterPayrollRows(rows = [], search = '') {
  const query = search.trim().toLowerCase();
  if (!query) return rows;
  return rows.filter((row) =>
    [row.employeeName, row.employeeId, row.department].some((value) =>
      (value || '').toLowerCase().includes(query)
    )
  );
}
