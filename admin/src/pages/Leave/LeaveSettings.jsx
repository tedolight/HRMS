import { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { PageContainer } from '../../components/common/PageTransition';
import {
  Shield,
  ArrowLeft,
  CheckCircle,
  Users,
  Search,
  Edit2,
  Check,
} from 'lucide-react';
import Card from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import LeaveBalanceCard from '../../components/leave/LeaveBalanceCard';
import LeaveEntitlementModal from '../../components/leave/LeaveEntitlementModal';
import useAdminStore from '../../store';

const EMPTY_LIST = [];

const DEFAULT_SETTINGS = {
  defaultEntitlement: 90,
  maxBalance: 90,
  dayCounting: 'calendar',
  noticeDays: 0,
  requireRejectionReason: true,
};

export const LeaveSettings = ({ onNavigate }) => {
  const storeSettings = useAdminStore((state) => state.leaveSettings) || DEFAULT_SETTINGS;
  const leaveBalances = useAdminStore((state) => state.leaveBalances) || EMPTY_LIST;
  const employees = useAdminStore((state) => state.employees) || EMPTY_LIST;
  const updateLeaveSettings = useAdminStore((state) => state.updateLeaveSettings);
  const updateLeaveEntitlement = useAdminStore((state) => state.updateLeaveEntitlement);

  // Form state
  const [formData, setFormData] = useState({
    defaultEntitlement: storeSettings.defaultEntitlement ?? 90,
    maxBalance: storeSettings.maxBalance ?? 90,
    dayCounting: storeSettings.dayCounting ?? 'calendar',
    noticeDays: storeSettings.noticeDays ?? 0,
    requireRejectionReason: storeSettings.requireRejectionReason ?? true,
  });

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [search, setSearch] = useState('');
  const [editingEmployee, setEditingEmployee] = useState(null);

  // Check if form is dirty
  const isDirty = useMemo(() => {
    return (
      formData.defaultEntitlement !== (storeSettings.defaultEntitlement ?? 90) ||
      formData.maxBalance !== (storeSettings.maxBalance ?? 90) ||
      formData.dayCounting !== (storeSettings.dayCounting ?? 'calendar') ||
      formData.noticeDays !== (storeSettings.noticeDays ?? 0) ||
      formData.requireRejectionReason !== (storeSettings.requireRejectionReason ?? true)
    );
  }, [formData, storeSettings]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    setSavedSuccess(false);
  };

  const handleSavePolicy = (e) => {
    e.preventDefault();
    if (updateLeaveSettings) {
      updateLeaveSettings(formData);
    }
    toast.success('Leave policy settings saved');
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleReset = () => {
    setFormData({
      defaultEntitlement: storeSettings.defaultEntitlement ?? 90,
      maxBalance: storeSettings.maxBalance ?? 90,
      dayCounting: storeSettings.dayCounting ?? 'calendar',
      noticeDays: storeSettings.noticeDays ?? 0,
      requireRejectionReason: storeSettings.requireRejectionReason ?? true,
    });
    setSavedSuccess(false);
    toast.info('Reverted unsaved changes');
  };

  const handleRestoreDefaults = () => {
    setFormData(DEFAULT_SETTINGS);
    setSavedSuccess(false);
    toast.info('Default leave policy values loaded (click Save to apply)');
  };

  // Filter employees for bottom table
  const filteredEmployees = useMemo(() => {
    const q = search.toLowerCase().trim();
    return employees.filter((emp) => {
      if (!q) return true;
      const name = emp.name || `${emp.firstName || ''} ${emp.lastName || ''}`;
      return (
        name.toLowerCase().includes(q) ||
        (emp.id && emp.id.toLowerCase().includes(q)) ||
        (emp.department && emp.department.toLowerCase().includes(q))
      );
    });
  }, [employees, search]);

  const handleNavigateBack = () => {
    if (onNavigate) {
      onNavigate('/leave');
    } else {
      window.history.pushState(null, '', '/leave');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const activeEmployeeBalance = useMemo(() => {
    if (!editingEmployee) return null;
    return (
      leaveBalances.find((b) => b.employeeId === editingEmployee.id) || {
        employeeId: editingEmployee.id,
        accrued: storeSettings.defaultEntitlement || 90,
        used: 0,
        remaining: storeSettings.defaultEntitlement || 90,
      }
    );
  }, [editingEmployee, leaveBalances, storeSettings]);

  const handleSaveEntitlement = (empId, newEntitlement, reason) => {
    if (updateLeaveEntitlement) {
      updateLeaveEntitlement(empId, newEntitlement, reason);
    }
    setEditingEmployee(null);
  };

  return (
    <PageContainer className="space-y-6 pb-12 min-w-0">
      {/* Page Heading matching template */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-full bg-[#d8f8ee] text-[#05695c] flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#092a32] tracking-tight">
              Leave Settings
            </h1>
            <p className="text-xs text-[#628097] mt-0.5">
              Manage leave policy and individual employee entitlements.
            </p>
          </div>
        </div>

        <div>
          <Button
            variant="secondary"
            onClick={handleNavigateBack}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Leave Requests</span>
          </Button>
        </div>
      </div>

      {/* Top 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)] gap-5 items-start">
        {/* Left Card: Leave Policy Form */}
        <Card className="p-6">
          <form onSubmit={handleSavePolicy} noValidate>
            <div className="mb-5">
              <h2 className="text-base font-bold text-[#092a32] flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#087f6d]" />
                <span>Leave Policy</span>
              </h2>
              <p className="text-xs text-[#628097] mt-1">
                Set the annual entitlement and balance limit. Unused days expire at Ethiopian year-end.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
              {/* Annual Entitlement */}
              <div>
                <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                  Annual entitlement (days) <span className="text-[#b65265]">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max="90"
                  required
                  value={formData.defaultEntitlement}
                  onChange={(e) =>
                    handleInputChange('defaultEntitlement', parseInt(e.target.value) || 0)
                  }
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                />
                <small className="block text-[10px] text-[#628097] mt-1.5 leading-relaxed">
                  Default: 90 days. Granted to new employees and on Meskerem 1. Changing this does not adjust existing balances.
                </small>
              </div>

              {/* Maximum Annual Balance */}
              <div>
                <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                  Maximum annual balance (days) <span className="text-[#b65265]">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max="90"
                  required
                  value={formData.maxBalance}
                  onChange={(e) =>
                    handleInputChange('maxBalance', parseInt(e.target.value) || 0)
                  }
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                />
                <small className="block text-[10px] text-[#628097] mt-1.5 leading-relaxed">
                  Default: 90 days. Choose 1–90 days; the cap cannot be lower than an existing remaining balance. No carryover.
                </small>
              </div>

              {/* Minimum Notice */}
              <div>
                <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                  Minimum notice (calendar days) <span className="text-[#b65265]">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="365"
                  required
                  value={formData.noticeDays}
                  onChange={(e) =>
                    handleInputChange('noticeDays', parseInt(e.target.value) || 0)
                  }
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                />
                <small className="block text-[10px] text-[#628097] mt-1.5 leading-relaxed">
                  Applies to new requests and changes to requested dates. Zero allows requests starting today.
                </small>
              </div>

              {/* Count Requested Days */}
              <div>
                <label className="block text-xs font-semibold text-[#092a32] mb-1.5">
                  Count requested days <span className="text-[#b65265]">*</span>
                </label>
                <select
                  value={formData.dayCounting}
                  onChange={(e) => handleInputChange('dayCounting', e.target.value)}
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                >
                  <option value="calendar">Calendar days (include weekends)</option>
                  <option value="weekdays">Working days (Monday–Friday)</option>
                </select>
                <small className="block text-[10px] text-[#628097] mt-1.5 leading-relaxed">
                  Used when creating or editing requests. Public holidays are not excluded.
                </small>
              </div>
            </div>

            {/* Checkbox toggle */}
            <div className="pt-2 pb-4 border-t border-[#edf3f6]">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.requireRejectionReason}
                  onChange={(e) =>
                    handleInputChange('requireRejectionReason', e.target.checked)
                  }
                  className="w-4 h-4 mt-0.5 accent-[#087f6d]"
                />
                <div>
                  <span className="text-xs font-bold text-[#092a32] block">
                    Require a reason when rejecting leave
                  </span>
                  <small className="text-[11px] text-[#628097] block mt-0.5">
                    Reopening a decision and adjusting an entitlement always require a reason.
                  </small>
                </div>
              </label>
            </div>

            {/* Bottom Form Actions */}
            <div className="pt-4 border-t border-[#edf3f6] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#628097]">
                {savedSuccess ? (
                  <span className="text-[#087f6d] font-semibold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Policy settings saved successfully!
                  </span>
                ) : isDirty ? (
                  'Unsaved changes'
                ) : (
                  'No unsaved changes'
                )}
              </span>

              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={handleRestoreDefaults}
                  className="text-xs text-[#087f6d] hover:underline font-medium px-2 py-1"
                >
                  Restore Defaults
                </button>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={!isDirty}
                  onClick={handleReset}
                  className="text-xs"
                >
                  Reset Changes
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={!isDirty}
                  className="flex items-center gap-1.5 text-xs"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Settings</span>
                </Button>
              </div>
            </div>
          </form>
        </Card>

        {/* Right Card: Saved Settings summary */}
        <Card as="aside" className="p-6">
          <h2 className="text-base font-bold text-[#092a32] flex items-center gap-2 mb-4">
            <CheckCircle className="w-4 h-4 text-[#087f6d]" />
            <span>Saved Settings</span>
          </h2>

          <dl className="text-xs space-y-0">
            <div className="flex justify-between items-center py-2.5 border-b border-[#edf3f6]">
              <dt className="text-[#628097]">Annual entitlement</dt>
              <dd className="font-semibold text-[#092a32]">{storeSettings.defaultEntitlement || 90} days</dd>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-[#edf3f6]">
              <dt className="text-[#628097]">Balance cap</dt>
              <dd className="font-semibold text-[#092a32]">{storeSettings.maxBalance || 90} days</dd>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-[#edf3f6]">
              <dt className="text-[#628097]">Leave year</dt>
              <dd className="font-semibold text-[#092a32]">2019 E.C.</dd>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-[#edf3f6]">
              <dt className="text-[#628097]">Annual renewal</dt>
              <dd className="font-semibold text-[#092a32]">Meskerem 1</dd>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-[#edf3f6]">
              <dt className="text-[#628097]">Next renewal</dt>
              <dd className="font-semibold text-[#092a32]">Sep 12, 2027</dd>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-[#edf3f6]">
              <dt className="text-[#628097]">Carryover</dt>
              <dd className="font-semibold text-[#092a32]">None</dd>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-[#edf3f6]">
              <dt className="text-[#628097]">Day counting</dt>
              <dd className="font-semibold text-[#092a32]">
                {storeSettings.dayCounting === 'weekdays' ? 'Working days' : 'Calendar days'}
              </dd>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-[#edf3f6]">
              <dt className="text-[#628097]">Minimum notice</dt>
              <dd className="font-semibold text-[#092a32]">{storeSettings.noticeDays || 0} days</dd>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-[#edf3f6]">
              <dt className="text-[#628097]">Rejection note</dt>
              <dd className="font-semibold text-[#092a32]">
                {storeSettings.requireRejectionReason ? 'Required' : 'Optional'}
              </dd>
            </div>
          </dl>

          <p className="text-[11px] text-[#628097] leading-relaxed mt-4">
            At midnight in Ethiopia on Meskerem 1, unused days expire and the balance renews to {storeSettings.defaultEntitlement || 90} days using the saved annual entitlement. Previous-year records are retained.
          </p>
        </Card>
      </div>

      {/* Bottom Card: Employee Entitlements */}
      <Card className="p-6">
        <div className="mb-4">
          <h2 className="text-base font-bold text-[#092a32] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#087f6d]" />
            <span>Employee Entitlements</span>
          </h2>
          <p className="text-xs text-[#628097] mt-1">
            Adjust this year’s entitlement with a reason. Annual renewal uses the saved entitlement, currently {storeSettings.defaultEntitlement || 90} days.
          </p>
        </div>

        {/* Search */}
        <div className="relative max-w-lg mb-4">
          <Search className="w-4 h-4 text-[#658da0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employee name, ID, or department…"
            className="w-full h-10 pl-9 pr-3 text-xs border border-[#d6e4e8] rounded-lg text-[#092a32] placeholder-[#628097] bg-white focus:outline-none focus:border-[#087f6d]"
          />
        </div>

        {/* Table */}
        <div className="overflow-x-auto border border-[#edf3f6] rounded-lg">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#f6f9fb] text-[#5c768a] text-[10px] tracking-wider uppercase font-semibold border-b border-[#e6eff2]">
                <th className="py-3 px-4">EMPLOYEE</th>
                <th className="py-3 px-4">DEPARTMENT</th>
                <th className="py-3 px-4">CURRENT BALANCE</th>
                <th className="py-3 px-4 text-right">HR ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3f6]">
              {filteredEmployees.map((emp) => {
                const balance = leaveBalances.find((b) => b.employeeId === emp.id) || {
                  accrued: storeSettings.defaultEntitlement || 90,
                  used: 0,
                  remaining: storeSettings.defaultEntitlement || 90,
                };
                const displayName = emp.name || `${emp.firstName || ''} ${emp.lastName || ''}`;

                return (
                  <tr key={emp.id} className="hover:bg-[#f9fcfb] transition-colors">
                    <td className="py-3 px-4">
                      <strong className="block text-[#092a32] font-semibold">
                        {displayName}
                      </strong>
                      <span className="font-mono text-[11px] text-[#628097] block mt-0.5">
                        {emp.id}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#48655f]">
                      {emp.department || 'General'}
                    </td>
                    <td className="py-3 px-4">
                      <LeaveBalanceCard
                        balance={balance}
                        maxBalance={storeSettings.maxBalance || 90}
                      />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        variant="secondary"
                        onClick={() => setEditingEmployee(emp)}
                        className="inline-flex items-center gap-1.5 text-xs py-1.5 px-3"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Adjust Entitlement</span>
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredEmployees.length === 0 && (
            <div className="text-center py-12 text-[#628097]">
              <p className="text-sm font-semibold text-[#092a32]">No matching employees</p>
              <p className="text-xs mt-1">Try another name, ID, or department.</p>
            </div>
          )}
        </div>
      </Card>

      {/* Entitlement adjustment modal */}
      {editingEmployee && (
        <LeaveEntitlementModal
          isOpen={!!editingEmployee}
          employee={editingEmployee}
          balance={activeEmployeeBalance}
          onSave={handleSaveEntitlement}
          onClose={() => setEditingEmployee(null)}
        />
      )}
    </PageContainer>
  );
};

export default LeaveSettings;
