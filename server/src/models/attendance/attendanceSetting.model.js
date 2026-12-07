import { query } from '../../config/db.js';

const DEFAULT_TAX_BANDS = [
  { upTo: 600, rate: 0, offset: 0 },
  { upTo: 1650, rate: 10, offset: 60 },
  { upTo: 3200, rate: 15, offset: 142.5 },
  { upTo: 5250, rate: 20, offset: 302.5 },
  { upTo: 7800, rate: 25, offset: 565 },
  { upTo: 10900, rate: 30, offset: 955 },
  { upTo: null, rate: 35, offset: 1500 },
];

async function getSettingsMap(conn = null) {
  const rows = await query('SELECT setting_key, setting_value FROM system_settings', [], conn);
  const map = new Map();
  for (const r of rows) {
    map.set(r.setting_key, r.setting_value);
  }
  return map;
}

async function upsertSetting(key, value, description = null, settingIp = '', conn = null) {
  await query(
    `INSERT INTO system_settings (setting_key, setting_ip, setting_value, description)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       setting_value = VALUES(setting_value),
       setting_ip = IF(VALUES(setting_ip) <> '', VALUES(setting_ip), setting_ip)`,
    [key, settingIp, String(value ?? ''), description],
    conn
  );
}

function toBool(val, fallback = true) {
  if (val === undefined || val === null || val === '') return fallback;
  return String(val).toLowerCase() === 'true' || val === '1';
}

export class SettingsModel {
  static async getGeneralSettings() {
    const m = await getSettingsMap();
    return {
      organizationName: m.get('ORGANIZATION_NAME') || 'Hadiya Zone Science & Technology Department',
      shortName: m.get('ORGANIZATION_SHORT_NAME') || 'Hadiya S&T Dept',
      regionalState: m.get('REGIONAL_STATE') || 'Central Ethiopia Regional State',
      zonalCapital: m.get('ADMINISTRATIVE_CAPITAL') || 'Hossana',
      directorateHead: m.get('DIRECTORATE_HEAD') || '',
      email: m.get('CONTACT_EMAIL') || 'contact@hadiyast.gov.et',
      helpline: m.get('CONTACT_PHONE') || '+251 46 555 1234',
      officeHeadquarters: m.get('OFFICE_HEADQUARTERS') || 'Zonal Administration Complex, Block A',
      workingHours: m.get('WORKING_HOURS') || 'Monday - Friday (8:30 AM - 5:30 PM)',
      fiscalCalendar: m.get('FISCAL_CALENDAR') || 'Ethiopian Calendar (EC)',
      currency: m.get('DEFAULT_CURRENCY') || 'ETB (Ethiopian Birr)',
      notificationsEnabled: toBool(m.get('NOTIFICATIONS_ENABLED'), true),
      emailAlerts: toBool(m.get('EMAIL_ALERTS_ENABLED'), true),
      attendanceIpVerification: toBool(m.get('ATTENDANCE_IP_VERIFICATION'), true),
      maintenanceMode: toBool(m.get('SYSTEM_MAINTENANCE_MODE'), false),
      portalVersion: '2.0.0',
    };
  }

  static async updateGeneralSettings(updates = {}) {
    const keyMapping = [
      ['organizationName', 'ORGANIZATION_NAME'],
      ['shortName', 'ORGANIZATION_SHORT_NAME'],
      ['regionalState', 'REGIONAL_STATE'],
      ['zonalCapital', 'ADMINISTRATIVE_CAPITAL'],
      ['directorateHead', 'DIRECTORATE_HEAD'],
      ['email', 'CONTACT_EMAIL'],
      ['helpline', 'CONTACT_PHONE'],
      ['officeHeadquarters', 'OFFICE_HEADQUARTERS'],
      ['workingHours', 'WORKING_HOURS'],
      ['fiscalCalendar', 'FISCAL_CALENDAR'],
      ['currency', 'DEFAULT_CURRENCY'],
      ['notificationsEnabled', 'NOTIFICATIONS_ENABLED'],
      ['emailAlerts', 'EMAIL_ALERTS_ENABLED'],
      ['attendanceIpVerification', 'ATTENDANCE_IP_VERIFICATION'],
      ['maintenanceMode', 'SYSTEM_MAINTENANCE_MODE'],
    ];

    for (const [field, dbKey] of keyMapping) {
      if (updates[field] !== undefined) {
        await upsertSetting(dbKey, String(updates[field]));
      }
    }
    return this.getGeneralSettings();
  }

  static async getAttendanceSettings() {
    const m = await getSettingsMap();
    return {
      startTime: m.get('ATTENDANCE_START_TIME') || '08:30',
      endTime: m.get('ATTENDANCE_END_TIME') || '17:30',
      gracePeriod: String(m.get('ATTENDANCE_GRACE_PERIOD_MINS') ?? '15'),
      allowedIps: m.get('ATTENDANCE_ALLOWED_IPS') ?? '',
    };
  }

  static async updateAttendanceSettings(updates = {}) {
    if (updates.startTime !== undefined) {
      await upsertSetting('ATTENDANCE_START_TIME', updates.startTime);
    }
    if (updates.endTime !== undefined) {
      await upsertSetting('ATTENDANCE_END_TIME', updates.endTime);
    }
    if (updates.gracePeriod !== undefined) {
      await upsertSetting('ATTENDANCE_GRACE_PERIOD_MINS', String(updates.gracePeriod));
    }
    if (updates.allowedIps !== undefined) {
      await upsertSetting('ATTENDANCE_ALLOWED_IPS', updates.allowedIps);
    }
    return this.getAttendanceSettings();
  }

  static async getLeaveSettings() {
    const m = await getSettingsMap();
    return {
      defaultEntitlement: String(m.get('LEAVE_DEFAULT_ENTITLEMENT') || '90'),
      maxBalance: String(m.get('MAX_LEAVE_CAP') || '90'),
      dayCounting: m.get('LEAVE_DAY_COUNTING') || 'calendar',
      noticeDays: String(m.get('LEAVE_NOTICE_DAYS') ?? '0'),
      requireRejectionReason: toBool(m.get('LEAVE_REQUIRE_REJECTION_REASON'), true),
    };
  }

  static async updateLeaveSettings(updates = {}) {
    if (updates.defaultEntitlement !== undefined) {
      await upsertSetting('LEAVE_DEFAULT_ENTITLEMENT', String(updates.defaultEntitlement));
    }
    if (updates.maxBalance !== undefined) {
      await upsertSetting('MAX_LEAVE_CAP', String(updates.maxBalance));
    }
    if (updates.dayCounting !== undefined) {
      await upsertSetting('LEAVE_DAY_COUNTING', String(updates.dayCounting));
    }
    if (updates.noticeDays !== undefined) {
      await upsertSetting('LEAVE_NOTICE_DAYS', String(updates.noticeDays));
    }
    if (updates.requireRejectionReason !== undefined) {
      await upsertSetting('LEAVE_REQUIRE_REJECTION_REASON', String(Boolean(updates.requireRejectionReason)));
    }
    return this.getLeaveSettings();
  }

  static async getPayrollPolicy() {
    const m = await getSettingsMap();
    let taxBands = DEFAULT_TAX_BANDS;
    const rawBands = m.get('PAYROLL_TAX_BANDS_JSON');
    if (rawBands) {
      try {
        const parsed = JSON.parse(rawBands);
        if (Array.isArray(parsed) && parsed.length > 0) taxBands = parsed;
      } catch {
        taxBands = DEFAULT_TAX_BANDS;
      }
    }

    const rawPension = Number(m.get('TAX_PENSION_RATE') ?? 7);
    const rawEmployerPension = Number(m.get('EMPLOYER_PENSION_RATE') ?? 11);

    return {
      incomeTaxStatus: m.get('PAYROLL_INCOME_TAX_STATUS') || 'active',
      pensionStatus: m.get('PAYROLL_PENSION_STATUS') || 'active',
      name: 'Ethiopian Civil Service Payroll Standard',
      pensionRate: rawPension > 0 && rawPension < 1 ? Math.round(rawPension * 100) : rawPension,
      employerPensionRate:
        rawEmployerPension > 0 && rawEmployerPension < 1
          ? Math.round(rawEmployerPension * 100)
          : rawEmployerPension,
      taxBands,
    };
  }

  static async updatePayrollPolicy(updates = {}) {
    if (updates.incomeTaxStatus !== undefined) {
      await upsertSetting('PAYROLL_INCOME_TAX_STATUS', String(updates.incomeTaxStatus));
    }
    if (updates.pensionStatus !== undefined) {
      await upsertSetting('PAYROLL_PENSION_STATUS', String(updates.pensionStatus));
    }
    if (updates.pensionRate !== undefined) {
      await upsertSetting('TAX_PENSION_RATE', String(updates.pensionRate));
    }
    if (updates.employerPensionRate !== undefined) {
      await upsertSetting('EMPLOYER_PENSION_RATE', String(updates.employerPensionRate));
    }
    if (Array.isArray(updates.taxBands)) {
      await upsertSetting('PAYROLL_TAX_BANDS_JSON', JSON.stringify(updates.taxBands));
    }
    return this.getPayrollPolicy();
  }
}

export const AttendanceSettingModel = SettingsModel;
