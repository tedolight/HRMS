import React, { useState } from 'react';
import Modal, { ModalActions } from '../common/Modal';
import Button from '../common/Button';

export default function AddDeductionModal({
  deduction,
  month = '2026-11',
  employees = [],
  onSave,
  onClose,
}) {
  const [formData, setFormData] = useState({
    name: deduction?.name || '',
    description: deduction?.description || '',
    kind: deduction?.kind || 'fixed',
    value: deduction?.value || deduction?.amount || '',
    appliesTo: deduction?.appliesTo || 'all',
    employeeIds: deduction?.employeeIds || [],
    active: deduction?.active !== false,
  });

  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Please provide a deduction name.');
      return;
    }
    if (!formData.value) {
      setError('Please provide a rate or amount.');
      return;
    }

    onSave({
      ...formData,
      id: deduction?.id,
      month,
      value: Number(formData.value),
    });
    onClose();
  };

  return (
    <Modal
      title={deduction?.id ? 'Edit Deduction' : 'Add New Deduction'}
      subtitle={`Configure deduction schedule for ${month}`}
      onClose={onClose}
      size="md"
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
              <option value="fixed">Fixed Amount (ETB)</option>
              <option value="percent">Percentage of Gross (%)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#466b82] uppercase tracking-[0.5px] mb-1.5">
              {formData.kind === 'percent' ? 'Percentage Rate (%)' : 'Amount (ETB)'} <span className="text-[#c75560]">*</span>
            </label>
            <input
              type="number"
              step="any"
              required
              value={formData.value}
              onChange={(e) => setFormData({ ...formData, value: e.target.value })}
              placeholder={formData.kind === 'percent' ? 'e.g. 5' : 'e.g. 1500'}
              className="w-full min-h-[40px] px-3.5 py-2 text-xs rounded-[8px] border border-[#e3eef2] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
            />
          </div>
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

        <ModalActions>
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {deduction?.id ? 'Save Changes' : 'Add Deduction'}
          </Button>
        </ModalActions>
      </form>
    </Modal>
  );
}

export { AddDeductionModal };
