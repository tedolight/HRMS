import { useState } from 'react';
import Modal, { ModalActions } from '../common/Modal';
import Button from '../common/Button';

export default function AddDeductionModal({
  deduction,
  month,
  employees = [],
  onSave,
  onClose,
}) {
  const [formData, setFormData] = useState({
    name: deduction?.name || '',
    description: deduction?.description || '',
    kind: deduction?.kind || 'fixed',
    value: deduction?.value ?? '',
    appliesTo: deduction?.appliesTo || 'all',
    employeeIds: deduction?.employeeIds || [],
  });

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Please provide a deduction name.');
      return;
    }
    const value = formData.kind === 'automatic' ? null : Number(formData.value);
    if (value !== null && (formData.value === '' || !Number.isFinite(value) || value < 0 ||
      (formData.kind === 'percent' && value > 100))) {
      setError('Please provide a valid rate or amount.');
      return;
    }
    if (formData.appliesTo === 'selected' && formData.employeeIds.length === 0) {
      setError('Select at least one employee.');
      return;
    }
    setSaving(true);
    try {
      await onSave({ ...formData, id: deduction?.id, value });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={deduction?.id ? 'Edit Deduction' : 'Add New Deduction'}
      subtitle={`Configure deduction schedule for ${month}`}
      onClose={() => { if (!saving) onClose(); }}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 text-xs text-[#b42344] bg-[#fff0f3] rounded-[6px] border border-[#ffd2dc]">
            {error}
          </div>
        )}

        <div>
          <label className="block text-[11px] font-bold text-[#466b82] uppercase tracking-[0.5px] mb-1.5">
            Deduction Name <span className="text-[#c75560]">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Housing Loan Recovery"
            className="w-full min-h-[40px] px-3.5 py-2 text-xs rounded-[8px] border border-[#e3eef2] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-[#466b82] uppercase tracking-[0.5px] mb-1.5">
            Description
          </label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="e.g. Monthly voluntary civil servant housing scheme deduction"
            className="w-full min-h-[40px] px-3.5 py-2 text-xs rounded-[8px] border border-[#e3eef2] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-bold text-[#466b82] uppercase tracking-[0.5px] mb-1.5">
              Calculation Kind <span className="text-[#c75560]">*</span>
            </label>
            <select
              value={formData.kind}
              onChange={(e) => setFormData({ ...formData, kind: e.target.value })}
              className="w-full min-h-[40px] px-3 py-2 text-xs rounded-[8px] border border-[#e3eef2] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
            >
              {deduction?.type === 'incomeTax' && <option value="automatic">Payroll tax bands</option>}
              <option value="fixed">Fixed Amount (ETB)</option>
              <option value="percent">Percentage of Gross (%)</option>
            </select>
          </div>

          {formData.kind !== 'automatic' && <div>
            <label className="block text-[11px] font-bold text-[#466b82] uppercase tracking-[0.5px] mb-1.5">
              {formData.kind === 'percent' ? 'Percentage Rate (%)' : 'Amount (ETB)'} <span className="text-[#c75560]">*</span>
            </label>
            <input
              type="number"
              min="0"
              max={formData.kind === 'percent' ? 100 : undefined}
              step="0.01"
              required
              value={formData.value}
              onChange={(e) => setFormData({ ...formData, value: e.target.value })}
              placeholder={formData.kind === 'percent' ? 'e.g. 5' : 'e.g. 1500'}
              className="w-full min-h-[40px] px-3.5 py-2 text-xs rounded-[8px] border border-[#e3eef2] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
            />
          </div>}
        </div>

        <div>
          <label className="block text-[11px] font-bold text-[#466b82] uppercase tracking-[0.5px] mb-1.5">
            Applies To <span className="text-[#c75560]">*</span>
          </label>
          <select
            value={formData.appliesTo}
            onChange={(e) => setFormData({ ...formData, appliesTo: e.target.value })}
            className="w-full min-h-[40px] px-3 py-2 text-xs rounded-[8px] border border-[#e3eef2] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          >
            <option value="all">All Employees</option>
            <option value="selected">Selected Employees</option>
          </select>
        </div>

        {formData.appliesTo === 'selected' && (
          <label className="block text-xs">
            <span>Employees</span>
            <select multiple size={Math.min(Math.max(employees.length, 3), 6)} value={formData.employeeIds}
              onChange={(e) => setFormData({ ...formData, employeeIds: Array.from(e.target.selectedOptions, (option) => option.value) })}
              className="mt-1 w-full rounded-lg border border-[#e3eef2] p-2">
              {employees.map((employee) => <option key={employee.id} value={String(employee.id)}>
                {employee.name || [employee.firstName, employee.lastName].filter(Boolean).join(' ')} ({employee.id})
              </option>)}
            </select>
          </label>
        )}

        <ModalActions>
          <Button variant="secondary" type="button" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {deduction?.id ? 'Save Changes' : 'Add Deduction'}
          </Button>
        </ModalActions>
      </form>
    </Modal>
  );
}

export { AddDeductionModal };
