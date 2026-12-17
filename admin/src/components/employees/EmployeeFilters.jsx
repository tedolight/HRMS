import React from 'react';
import { Search } from 'lucide-react';
import useAdminStore from '../../store';

const JOB_GRADES = [
  'Grade II (Associate)',
  'Grade II',
  'Grade III (Senior)',
  'Grade III',
  'Grade IV',
];

export const EmployeeFilters = ({
  search,
  onSearch,
  department,
  grade,
  status,
  onFilter,
  onClear,
}) => {
  const departments = useAdminStore((state) => state.departments) || [];

  return (
    <div className="flex items-center flex-wrap gap-2.5 pb-4 border-b border-[#f0f4f6] mb-4">
      {/* Search Input */}
      <div className="flex items-center gap-2 min-w-[200px] flex-1 h-[38px] px-3 bg-white border border-[#d6e4e8] rounded-[6px] text-[#658da0] focus-within:border-[#087f6d] transition-all">
        <Search className="w-4 h-4 text-[#658da0] shrink-0" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search by name, email, or employee ID…"
          className="w-full min-w-0 bg-transparent border-0 outline-none text-xs text-[#092a32] placeholder-[#628097]"
        />
      </div>

      {/* Department Select */}
      <select
        value={department}
        onChange={(e) => onFilter('department', e.target.value)}
        className="h-[38px] px-3 bg-white border border-[#d6e4e8] rounded-[6px] text-[#466b82] text-xs outline-none cursor-pointer focus:border-[#087f6d] max-w-[170px]"
      >
        <option value="">All Departments</option>
        {department && !departments.some((entry) => entry.name === department) && <option value={department}>{department}</option>}
        {departments.map((d) => (
          <option key={d.id} value={d.name}>
            {d.name}
          </option>
        ))}
      </select>

      {/* Grade Select */}
      <select
        value={grade}
        onChange={(e) => onFilter('grade', e.target.value)}
        className="h-[38px] px-3 bg-white border border-[#d6e4e8] rounded-[6px] text-[#466b82] text-xs outline-none cursor-pointer focus:border-[#087f6d] max-w-[160px]"
      >
        <option value="">All Job Grades</option>
        {JOB_GRADES.map((g) => (
          <option key={g} value={g}>
            {g}
          </option>
        ))}
      </select>

      {/* Status Select */}
      <select
        value={status}
        onChange={(e) => onFilter('status', e.target.value)}
        className="h-[38px] px-3 bg-white border border-[#d6e4e8] rounded-[6px] text-[#466b82] text-xs outline-none cursor-pointer focus:border-[#087f6d] max-w-[130px]"
      >
        <option value="">All Status</option>
        <option value="Active">Active</option>
        <option value="On Leave">On Leave</option>
        <option value="Inactive">Inactive</option>
        <option value="Onboarding">Onboarding</option>
      </select>

      {/* Clear Button */}
      <button
        type="button"
        onClick={onClear}
        className="text-xs font-semibold text-[#087f6d] hover:underline px-2 py-1.5 transition-colors cursor-pointer"
      >
        Clear All
      </button>
    </div>
  );
};

export default EmployeeFilters;
