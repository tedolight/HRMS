import React, { useState } from 'react';
import { Modal, ModalActions } from '../common/Modal';
import { Button } from '../common/Button';

export default function PostJobForm({
  job,
  departments = [],
  onSave,
  onClose,
}) {
  const [formData, setFormData] = useState({
    title: job?.title || '',
    department: job?.department || (departments[0]?.name || 'Software Engineering'),
    deadline: job?.deadline || '2026-12-31',
    status: job?.status || 'OPEN',
    description: job?.description || '',
  });

  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError('Please provide a job title.');
      return;
    }
    if (!formData.description.trim()) {
      setError('Please provide a job description.');
      return;
    }

    onSave({
      ...formData,
      id: job?.id,
    });
    onClose();
  };

  return (
    <Modal
      title={job?.id ? 'Edit Job Vacancy' : 'Create New Job Vacancy'}
      onClose={onClose}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 text-[12px] text-[#b42344] bg-[#fff0f3] rounded-[6px] border border-[#ffd2dc]">
            {error}
          </div>
        )}

        <div>
          <label className="block text-[11px] font-bold text-[#466b82] uppercase tracking-[0.5px] mb-1.5">
            Job Title <span className="text-[#c75560]">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Senior Software Engineer"
            className="w-full min-h-[42px] px-3.5 py-2 text-[12.5px] rounded-[8px] border border-[#e3eef2] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-bold text-[#466b82] uppercase tracking-[0.5px] mb-1.5">
              Department <span className="text-[#c75560]">*</span>
            </label>
            <select
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className="w-full min-h-[42px] px-3 py-2 text-[12.5px] rounded-[8px] border border-[#e3eef2] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
            >
              <option value="Software Engineering">Software Engineering</option>
              <option value="Cybersecurity & Quality Assurance">Cybersecurity & Quality Assurance</option>
              <option value="Network & Infrastructure">Network & Infrastructure</option>
              <option value="Hadiya Science Information Technology">Hadiya Science Information Technology</option>
              <option value="Database & Cloud Systems">Database & Cloud Systems</option>
              <option value="Administration & HR Services">Administration & HR Services</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#466b82] uppercase tracking-[0.5px] mb-1.5">
              Application Deadline <span className="text-[#c75560]">*</span>
            </label>
            <input
              type="date"
              required
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              className="w-full min-h-[42px] px-3.5 py-2 text-[12.5px] rounded-[8px] border border-[#e3eef2] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-[#466b82] uppercase tracking-[0.5px] mb-1.5">
            Status <span className="text-[#c75560]">*</span>
          </label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            className="w-full min-h-[42px] px-3 py-2 text-[12.5px] rounded-[8px] border border-[#e3eef2] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          >
            <option value="OPEN">OPEN</option>
            <option value="CLOSED">CLOSED</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-[#466b82] uppercase tracking-[0.5px] mb-1.5">
            Job Description & Responsibilities <span className="text-[#c75560]">*</span>
          </label>
          <textarea
            required
            rows={4}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Detailed requirements, duties, qualifications…"
            className="w-full px-3.5 py-2 text-[12.5px] rounded-[8px] border border-[#e3eef2] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d] resize-y"
          />
        </div>

        <ModalActions>
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {job?.id ? 'Save Changes' : formData.status === 'CLOSED' ? 'Save Vacancy' : 'Publish Vacancy'}
          </Button>
        </ModalActions>
      </form>
    </Modal>
  );
}

export { PostJobForm };
