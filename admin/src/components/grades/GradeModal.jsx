import React, { useState } from 'react';
import Modal, { ModalActions } from '../common/Modal';
import { Button } from '../common/Button';

export default function GradeModal({
  isOpen,
  grade,
  onSave,
  onClose,
}) {
  const [name, setName] = useState(grade?.name || '');
  const [salary, setSalary] = useState(grade?.salary || '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Grade title is required.');
      return;
    }
    const numSalary = Number(salary);
    if (!numSalary || numSalary <= 0) {
      setError('Please enter a valid base salary.');
      return;
    }
    setSaving(true);
    try {
      await onSave({ name: name.trim(), salary: numSalary });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => { if (!saving) onClose(); }}
      title={grade ? 'Edit Job Grade' : 'Add New Job Grade'}
      subtitle="Set the grade title and its base salary in Ethiopian Birr"
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 py-2 text-xs">
        {grade && (
          <p className="text-xs text-[#628097]">
            Grade ID: <strong className="text-[#087f6d]">#{grade.id}</strong>
          </p>
        )}

        <div>
          <label className="block text-xs font-semibold text-[#092a32] mb-1">
            Job Grade Title <span className="text-[#b65265]">*</span>
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            placeholder="e.g. Lead Cloud Architect"
            className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#092a32] mb-1">
            Base Salary (ETB) <span className="text-[#b65265]">*</span>
          </label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            required
            value={salary}
            onChange={(e) => {
              setSalary(e.target.value);
              setError('');
            }}
            placeholder="e.g. 18500"
            className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          />
          <small className="block text-[10px] text-[#628097] mt-1">
            Standard monthly base salary before allowances or taxes.
          </small>
        </div>

        {error && <p className="text-xs text-[#b4213e] font-medium">{error}</p>}

        <ModalActions>
          <Button variant="secondary" size="sm" type="button" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit" disabled={saving}>
            Save Grade
          </Button>
        </ModalActions>
      </form>
    </Modal>
  );
}
