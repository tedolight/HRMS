import React from 'react';
import { Building2, Edit2, Trash2 } from 'lucide-react';

export default function DepartmentTable({
  departments = [],
  onEdit,
  onDelete,
  onViewEmployees,
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs border-collapse" id="department-table">
        <thead>
          <tr className="bg-[#f6f9fb] border-b border-[#e6eff2] text-[9.5px] font-bold tracking-wider text-[#5c768a] uppercase">
            <th className="py-3 px-3 rounded-l-md">ID</th>
            <th className="py-3 px-3">Department</th>
            <th className="py-3 px-3">Code</th>
            <th className="py-3 px-3">Department Head</th>
            <th className="py-3 px-3">Employees</th>
            <th className="py-3 px-3">Status</th>
            <th className="py-3 px-3 rounded-r-md text-right sm:text-left">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#f0f4f6]">
          {departments.map((dept) => {
            const color = dept.color || '#087f6d';
            return (
              <tr key={dept.id} className="hover:bg-[#f9fcfb] transition-colors">
                {/* ID */}
                <td className="py-3 px-3 font-mono font-semibold text-[10px] text-[#547082] whitespace-nowrap">
                  #{dept.id}
                </td>

                {/* Department Info */}
                <td className="py-3 px-3 min-w-[200px]">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                      style={{
                        color: color,
                        backgroundColor: `${color}18`,
                      }}
                    >
                      <Building2 className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <strong className="block text-[11px] font-semibold text-[#092a32] truncate">
                        {dept.name}
                      </strong>
                      {dept.description && (
                        <p className="text-[10px] text-[#628097] truncate">{dept.description}</p>
                      )}
                    </div>
                  </div>
                </td>

                {/* Code */}
                <td className="py-3 px-3">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#e0f8ef] text-[#067562] text-[10px] font-medium">
                    {dept.code}
                  </span>
                </td>

                {/* Department Head */}
                <td className="py-3 px-3 min-w-[140px]">
                  {dept.head ? (
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-[#e2eee6] text-[#607c56] text-[9.5px] font-bold flex items-center justify-center shrink-0 border border-white">
                        {dept.head.photo ? (
                          <img
                            src={dept.head.photo.dataUrl || dept.head.avatar}
                            alt=""
                            className="w-full h-full object-cover rounded-full"
                          />
                        ) : (
                          dept.head.name
                            ? dept.head.name
                                .split(' ')
                                .slice(0, 2)
                                .map((n) => n[0])
                                .join('')
                            : 'DH'
                        )}
                      </span>
                      <div className="min-w-0">
                        <strong className="block text-[11px] font-semibold text-[#092a32] truncate">
                          {dept.head.name}
                        </strong>
                        <small className="block text-[9.5px] text-[#628097]">{dept.head.id}</small>
                      </div>
                    </div>
                  ) : (
                    <span className="text-[#628097] text-xs">Not assigned</span>
                  )}
                </td>

                {/* Employees Count Button */}
                <td className="py-3 px-3">
                  <button
                    onClick={() => onViewEmployees && onViewEmployees(dept.name)}
                    className="min-w-[30px] h-[28px] px-2 rounded-[6px] bg-[#edf8f7] text-[#087f6d] font-bold text-xs hover:bg-[#d8f2e8] transition-colors"
                    title={`View ${dept.count || 0} employees`}
                  >
                    {dept.count || 0}
                  </button>
                </td>

                {/* Status */}
                <td className="py-3 px-3">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-[#ddf7e9] text-[#07814c]">
                    <span className="w-1 h-1 rounded-full bg-current" />
                    {dept.status || 'Active'}
                  </span>
                </td>

                {/* Actions */}
                <td className="py-3 px-3 text-right sm:text-left">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onEdit && onEdit(dept)}
                      className="w-7 h-7 inline-flex items-center justify-center rounded-[6px] bg-[#eafaf2] text-[#07816a] hover:brightness-95 transition-all"
                      title="Edit department"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete && onDelete(dept)}
                      className="w-7 h-7 inline-flex items-center justify-center rounded-[6px] bg-[#fff0f3] text-[#db4967] hover:brightness-95 transition-all"
                      title="Delete department"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
