import React, { useState, useEffect } from 'react';
import Modal, { ModalActions } from '../common/Modal';
import Button from '../common/Button';
import useAdminStore from '../../store';
import { belongsToDepartment } from '../../utils/helpers/helpers';

export default function DepartmentModal({
  isOpen,
  onClose,
  onSubmit,
  department = null,
}) {
  const employees = useAdminStore((state) => state.employees || []);
  const candidates = department ? employees.filter((employee) => belongsToDepartment(employee, department)) : [];
  const currentHeadId = String(department?.headId ?? '');
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    headId: '',
    description: '',
    status: 'Active',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const selectedHead = candidates.find((employee) => String(employee.id).toLowerCase() === formData.headId.toLowerCase());

  useEffect(() => {
    setError('');
    if (department) {
      setFormData({
        name: department.name || '',
        code: department.code || '',
        headId: currentHeadId,
        description: department.description || '',
        status: department.status || 'Active',
      });
    } else {
      setFormData({
        name: '',
        code: '',
        headId: '',
        description: '',
        status: 'Active',
      });
    }
  }, [currentHeadId, department, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');
    const details = { ...formData };
    if (department && details.headId.toLowerCase() === currentHeadId.toLowerCase()) delete details.headId;
    try {
      await onSubmit(details);
      onClose();
    } catch (saveError) {
      setError(saveError.message || 'Unable to save the department.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={saving ? undefined : onClose}
      title={department ? 'Edit Department' : 'Add Department'}
      subtitle="Organize your team and department details"
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#092a32] mb-1">
            Department Name *
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Cybersecurity & Quality Assurance"
            className="w-full px-3.5 py-2 text-xs rounded-lg border border-[#d6e4e8] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d] focus:ring-1 focus:ring-[#087f6d]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#092a32] mb-1">
              Code *
            </label>
            <input
              type="text"
              required
              maxLength="6"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              placeholder="e.g. CQA"
              className="w-full px-3.5 py-2 text-xs font-mono uppercase rounded-lg border border-[#d6e4e8] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d] focus:ring-1 focus:ring-[#087f6d]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#092a32] mb-1">
              Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#d6e4e8] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d] focus:ring-1 focus:ring-[#087f6d]"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="department-head" className="block text-xs font-semibold text-[#092a32] mb-1">
            Team Leader
          </label>
          <select
            id="department-head"
            value={selectedHead?.id ?? formData.headId}
            onChange={(e) => setFormData({ ...formData, headId: e.target.value })}
            className="w-full px-3 py-2 text-xs rounded-lg border border-[#d6e4e8] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d] focus:ring-1 focus:ring-[#087f6d]"
          >
            <option value="">Not assigned</option>
            {formData.headId && !selectedHead && (
              <option value={formData.headId} disabled>Current head is unavailable</option>
            )}
            {candidates.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name || `${emp.firstName} ${emp.lastName}`} ({emp.id})
              </option>
            ))}
          </select>
          {!candidates.length && (
            <p className="mt-1 text-xs text-[#628097]">Assign employees to this department before selecting a team leader.</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#092a32] mb-1">
            Description
          </label>
          <textarea
            rows="2"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Brief description of responsibilities..."
            className="w-full px-3.5 py-2 text-xs rounded-lg border border-[#d6e4e8] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d] focus:ring-1 focus:ring-[#087f6d]"
          />
        </div>

        {error && <p role="alert" className="text-xs text-[#9d3347]">{error}</p>}
        <ModalActions>
          <Button variant="secondary" size="sm" type="button" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit" disabled={saving}>
            {saving ? 'Saving…' : department ? 'Save Changes' : 'Create Department'}
          </Button>
        </ModalActions>
      </form>
    </Modal>
  );
}
