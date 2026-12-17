import React from 'react';
import { Eye, Edit2, Trash2 } from 'lucide-react';

const AVATAR_COLORS = [
  { bg: '#e2eee6', text: '#607c56' },
  { bg: '#efe8e3', text: '#956948' },
  { bg: '#e3ecf3', text: '#527994' },
  { bg: '#eee8f4', text: '#86679f' },
];

const DEPARTMENT_TAG_COLORS = [
  'bg-[#e2f7f0] text-[#187568]',
  'bg-[#efebfd] text-[#7351a9]',
  'bg-[#e7f1ff] text-[#3979aa]',
  'bg-[#fff5dc] text-[#906916]',
];

export default function EmployeeTable({
  employees = [],
  selectedIds = [],
  onToggleSelection,
  onToggleAll,
  onSelect,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  const allSelected =
    employees.length > 0 && employees.every((e) => selectedIds.includes(e.id));
  const someSelected =
    employees.some((e) => selectedIds.includes(e.id)) && !allSelected;

  const formatDateLabel = (dateStr) => {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="overflow-x-auto" id="employee-directory-table">
      <table className="w-full text-left text-xs border-collapse">
        <thead>
          <tr className="bg-[#f4faf7] border-b border-[#dbebe3] text-[10px] font-bold tracking-wider text-[#516d63] uppercase">
            <th className="py-3 px-3 w-8 rounded-l-xl">
              <input
                type="checkbox"
                checked={allSelected}
                ref={(input) => {
                  if (input) input.indeterminate = someSelected;
                }}
                onChange={onToggleAll || (() => {})}
                className="w-3.5 h-3.5 rounded border-[#dbebe3] text-[#0d6b52] focus:ring-[#0d6b52] cursor-pointer"
              />
            </th>
            <th className="py-3 px-3">EMPLOYEE ID</th>
            <th className="py-3 px-3">FULL NAME</th>
            <th className="py-3 px-3">EMAIL / LOGIN ID</th>
            <th className="py-3 px-3">DEPARTMENT</th>
            <th className="py-3 px-3">JOB GRADE</th>
            <th className="py-3 px-3">EMPLOYEE TYPE</th>
            <th className="py-3 px-3">STATUS</th>
            <th className="py-3 px-3">HIRED DATE</th>
            <th className="py-3 px-3 rounded-r-xl text-right sm:text-left">ACTIONS</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#edf5f1]">
          {employees.map((emp, index) => {
            const isSelected = selectedIds.includes(emp.id);
            const avatarColor = AVATAR_COLORS[index % AVATAR_COLORS.length];
            const deptTagColor =
              DEPARTMENT_TAG_COLORS[index % DEPARTMENT_TAG_COLORS.length];
            const initials = emp.name
              ? emp.name
                  .split(' ')
                  .slice(0, 2)
                  .map((n) => n[0])
                  .join('')
              : emp.firstName && emp.lastName
              ? `${emp.firstName[0]}${emp.lastName[0]}`
              : 'EM';

            return (
              <tr
                key={emp.id}
                className={`transition-colors duration-150 ${
                  isSelected ? 'bg-[#e6f7f1]' : 'hover:bg-[#f4faf7]'
                }`}
              >
                {/* Checkbox */}
                <td className="py-3 px-3">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggleSelection && onToggleSelection(emp.id)}
                    className="w-3.5 h-3.5 rounded border-[#dbebe3] text-[#0d6b52] focus:ring-[#0d6b52] cursor-pointer"
                  />
                </td>

                {/* ID */}
                <td className="py-3 px-3 font-mono font-semibold text-xs text-[#516d63] whitespace-nowrap">
                  {emp.id}
                </td>

                {/* Name & Avatar */}
                <td className="py-3 px-3 min-w-[170px]">
                  <div
                    onClick={() => onSelect && onSelect(emp)}
                    className="flex items-center gap-2.5 cursor-pointer group"
                  >
                    <span
                      className="w-8 h-8 rounded-xl inline-flex items-center justify-center shrink-0 text-xs font-bold border border-white shadow-2xs"
                      style={{
                        backgroundColor: avatarColor.bg,
                        color: avatarColor.text,
                      }}
                    >
                      {emp.photo?.dataUrl || emp.avatar ? (
                        <img
                          src={emp.photo?.dataUrl || emp.avatar}
                          alt=""
                          className="w-full h-full object-cover rounded-xl"
                        />
                      ) : (
                        initials
                      )}
                    </span>
                    <div className="min-w-0">
                      <strong className="block text-xs font-bold text-[#0a4738] group-hover:text-[#0d6b52] group-hover:underline truncate">
                        {emp.name || `${emp.firstName} ${emp.lastName}`}
                      </strong>
                      <small className="block text-[11px] text-[#7c988e] truncate mt-0.5">
                        {emp.qualification || emp.designation || 'Qualification not provided'}
                      </small>
                    </div>
                  </div>
                </td>

                {/* Email / Login ID */}
                <td className="py-3 px-3">
                  <span className="inline-block px-2 py-0.5 rounded-md bg-[#f4faf7] border border-[#dbebe3] font-mono text-xs text-[#516d63]">
                    {emp.email || '—'}
                  </span>
                </td>

                {/* Department */}
                <td className="py-3 px-3 min-w-[140px]">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-[6px] text-[9.5px] font-medium leading-tight ${deptTagColor}`}
                  >
                    {emp.department}
                  </span>
                </td>

                {/* Job Grade & Salary */}
                <td className="py-3 px-3 whitespace-nowrap">
                  <div className="text-[10.5px] font-medium text-[#092a32]">
                    {emp.grade || 'Grade II'}
                  </div>
                  <small className="block text-[9.5px] text-[#628097] mt-0.5 font-medium">
                    {emp.basicSalary != null
                      ? `ETB ${Number(emp.basicSalary).toLocaleString('en-US')}`
                      : '—'}
                  </small>
                </td>

                {/* Employee Type */}
                <td className="py-3 px-3 whitespace-nowrap">
                  <span className="inline-block px-2 py-0.5 rounded-[6px] text-[9.5px] font-semibold bg-[#eef5f2] text-[#0a4738]">
                    {emp.employmentType || 'Permanent'}
                  </span>
                  <small className="block text-[9.5px] text-[#628097] mt-0.5 font-medium">
                    {emp.portalRole ||
                      (emp.role === 'HEAD_DEPARTMENT'
                        ? 'Head Department'
                        : emp.role === 'DEPARTMENT_HEAD'
                          ? 'Team Leader'
                          : 'Employee')}
                  </small>
                </td>

                {/* Status Dropdown */}
                <td className="py-3 px-3">
                  <select
                    value={emp.status || 'Active'}
                    onChange={(e) => onStatusChange && onStatusChange(emp.id, e.target.value)}
                    className="px-2 py-1 rounded-[6px] text-[9.5px] font-semibold bg-[#ddf7e9] text-[#07814c] border-0 cursor-pointer focus:outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Onboarding">Onboarding</option>
                  </select>
                </td>

                {/* Hired Date */}
                <td className="py-3 px-3 text-[10.5px] text-[#628097] whitespace-nowrap">
                  {formatDateLabel(emp.hiredDate || emp.joinDate)}
                </td>

                {/* Actions */}
                <td className="py-3 px-3 text-right sm:text-left whitespace-nowrap">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onSelect && onSelect(emp)}
                      className="w-7 h-7 inline-flex items-center justify-center rounded-[6px] bg-[#edf4fe] text-[#467c9b] hover:brightness-95 transition-all"
                      title="View employee"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit && onEdit(emp)}
                      className="w-7 h-7 inline-flex items-center justify-center rounded-[6px] bg-[#eafaf2] text-[#07816a] hover:brightness-95 transition-all"
                      title="Edit employee"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete && onDelete(emp)}
                      className="w-7 h-7 inline-flex items-center justify-center rounded-[6px] bg-[#fff0f3] text-[#db4967] hover:brightness-95 transition-all"
                      title="Delete employee"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
          {employees.length === 0 && (
            <tr>
              <td colSpan={9} className="py-10 text-center text-[#628097] text-xs">
                No matching employees found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
