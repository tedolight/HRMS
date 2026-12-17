import React from 'react';
import useAdminStore from '../../store';
import { EMPLOYMENT_TYPES } from '../../utils/constants/constants';

export const JobDetailsForm = ({ data, onChange }) => {
  const departments = useAdminStore((state) => state.departments);

  return (
    <div className="space-y-4">
      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2">
        Position & Departmental Placement
      </h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Department *
          </label>
          <select
            value={data.department || ''}
            onChange={(e) => onChange('department', e.target.value)}
            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          >
            <option value="">Select Department...</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Job Title / Designation *
          </label>
          <input
            type="text"
            required
            value={data.designation || ''}
            onChange={(e) => onChange('designation', e.target.value)}
            placeholder="e.g. Senior Systems Analyst"
            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Employment Type *
          </label>
          <select
            value={data.employmentType || 'full_time'}
            onChange={(e) => onChange('employmentType', e.target.value)}
            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          >
            {EMPLOYMENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Official Joining Date *
          </label>
          <input
            type="date"
            required
            value={data.joinDate || ''}
            onChange={(e) => onChange('joinDate', e.target.value)}
            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
      </div>
    </div>
  );
};

export default JobDetailsForm;
