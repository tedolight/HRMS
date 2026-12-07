import { SettingsModel } from '../attendance/attendanceSetting.model.js';

export function calculateEthiopianIncomeTax(gross, policy) {
  if (policy.incomeTaxStatus && policy.incomeTaxStatus !== 'active') return 0;
  const bands = Array.isArray(policy.taxBands) ? policy.taxBands : [];
  for (const band of bands) {
    if (band.upTo === null || gross <= Number(band.upTo)) {
      return Math.max(0, Math.round((gross * Number(band.rate || 0)) / 100 - Number(band.offset || 0)));
    }
  }
  return 0;
}

export class DeductionModel {
  static async getPolicy() {
    return SettingsModel.getPayrollPolicy();
  }

  static async updatePolicy(updates) {
    return SettingsModel.updatePayrollPolicy(updates);
  }
}
