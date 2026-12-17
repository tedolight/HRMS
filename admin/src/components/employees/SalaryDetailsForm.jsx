import React from 'react';

export const SalaryDetailsForm = ({ data, onChange }) => {
  return (
    <div className="space-y-4">
      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2">
        Compensation & Civil Grade
      </h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Basic Monthly Salary (ETB) *
          </label>
          <input
            type="number"
            min="0"
            step="100"
            required
            value={data.salary || ''}
            onChange={(e) => onChange('salary', Number(e.target.value))}
            placeholder="e.g. 35000"
            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Civil Service Grade Level
          </label>
          <input
            type="text"
            value={data.grade || ''}
            onChange={(e) => onChange('grade', e.target.value)}
            placeholder="e.g. Senior-I or Grade-14"
            className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
      </div>
    </div>
  );
};

export default SalaryDetailsForm;
