import React from 'react';
import Card from '../common/Card';
import { Users, ChevronRight } from 'lucide-react';

const AVATAR_COLORS = [
  { bg: '#e2eee6', text: '#607c56' },
  { bg: '#efe8e3', text: '#956948' },
  { bg: '#e3ecf3', text: '#527994' },
  { bg: '#eee8f4', text: '#86679f' },
];

export default function EmployeeRecentHires({
  employees = [],
  onViewAll,
  onSelectEmployee,
}) {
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

  const recentHires = [...employees]
    .sort((a, b) => (b.hiredDate || b.joinDate || '').localeCompare(a.hiredDate || a.joinDate || ''))
    .slice(0, 4);

  return (
    <Card className="p-4 sm:p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="flex items-center gap-2 text-xs font-bold text-[#092a32]">
            <Users className="w-4 h-4 text-[#087f6d]" />
            <span>Recent Hires</span>
          </h2>
          <button
            type="button"
            onClick={onViewAll}
            className="text-[10px] font-semibold text-[#087f6d] hover:underline"
          >
            View all
          </button>
        </div>

        <div className="divide-y divide-[#edf3f6] mt-1">
          {recentHires.map((emp, index) => {
            const avatarColor = AVATAR_COLORS[index % AVATAR_COLORS.length];
            const initials = emp.name
              ? emp.name
                  .split(' ')
                  .slice(0, 2)
                  .map((n) => n[0])
                  .join('')
              : emp.firstName && emp.lastName
              ? `${emp.firstName[0]}${emp.lastName[0]}`
              : 'EH';

            return (
              <div
                key={emp.id}
                onClick={() => onSelectEmployee && onSelectEmployee(emp)}
                className="flex items-center gap-2.5 py-2.5 cursor-pointer group text-left"
              >
                <span
                  className="w-7 h-7 rounded-full inline-flex items-center justify-center shrink-0 text-[9px] font-bold border-2 border-white shadow-2xs"
                  style={{
                    backgroundColor: avatarColor.bg,
                    color: avatarColor.text,
                  }}
                >
                  {initials}
                </span>

                <div className="flex-1 min-w-0">
                  <strong className="block text-[11px] font-semibold text-[#092a32] group-hover:text-[#087f6d] truncate transition-colors">
                    {emp.name || `${emp.firstName} ${emp.lastName}`}
                  </strong>
                  <small className="block text-[9.5px] text-[#628097] truncate mt-0.5">
                    {emp.department}
                  </small>
                  <small className="block text-[9px] text-[#8ea4b2]">
                    {formatDateLabel(emp.hiredDate || emp.joinDate)}
                  </small>
                </div>

                <ChevronRight className="w-3.5 h-3.5 text-[#7b98a7] group-hover:text-[#087f6d] transition-colors" />
              </div>
            );
          })}
          {recentHires.length === 0 && (
            <p className="py-6 text-center text-[11px] text-[#628097]">
              New employees will appear here.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
