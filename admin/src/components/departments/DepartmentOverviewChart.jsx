import React, { useState } from 'react';
import Card from '../common/Card';

export default function DepartmentOverviewChart({
  departments = [],
  total = 0,
  onSelectDepartment,
}) {
  const [activeDept, setActiveDept] = useState(null);
  const activeDepartments = departments.filter((d) => d.count > 0);
  const computedTotal = activeDepartments.reduce((sum, d) => sum + d.count, 0);
  const displayTotal = total || computedTotal;
  const selected = activeDept !== null ? activeDepartments[activeDept] : null;

  return (
    <Card className="p-4 sm:p-5 flex flex-col justify-between">
      <div>
        <h2 className="text-xs font-bold text-[#092a32] mb-3">
          Department Overview
        </h2>

        {/* Donut and Center Count */}
        <div className="relative w-[150px] h-[150px] mx-auto my-1" onMouseLeave={() => setActiveDept(null)}>
          <svg className="w-full h-full" viewBox="0 0 200 200" aria-hidden="true">
            {total === 0 && (
              <circle
                cx="100"
                cy="100"
                r="78"
                fill="none"
                stroke="#e4eeeb"
                strokeWidth="32"
              />
            )}
            {activeDepartments.map((dept, index) => {
              const percentage = total ? (dept.count / total) * 100 : 0;
              const offset =
                (activeDepartments
                  .slice(0, index)
                  .reduce((sum, item) => sum + item.count, 0) /
                  (total || 1)) *
                100;

              return (
                <circle
                  key={dept.name}
                  cx="100"
                  cy="100"
                  r="78"
                  fill="none"
                  stroke={dept.color}
                  strokeWidth="32"
                  pathLength="100"
                  strokeDasharray={`${Math.max(0, percentage - 0.4)} ${100 - Math.max(0, percentage - 0.4)}`}
                  strokeDashoffset={-offset - 0.2}
                  transform="rotate(-90 100 100)"
                  className={`transition-opacity duration-150 cursor-pointer ${
                    selected && activeDept !== index ? 'opacity-40' : 'opacity-100'
                  }`}
                  onMouseEnter={() => setActiveDept(index)}
                  onClick={() => onSelectDepartment?.(dept.name)}
                >
                  <title>{`${dept.name}: ${dept.count} (${percentage.toFixed(1)}%)`}</title>
                </circle>
              );
            })}
          </svg>

          {/* Center Info */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-2 text-center">
            <strong className="text-[26px] font-bold text-[#092a32] leading-none">
              {selected ? selected.count : displayTotal}
            </strong>
            <span className="text-[10px] text-[#628097] mt-0.5 font-medium truncate max-w-[90px]">
              {selected ? selected.name : 'Total'}
            </span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <ul className="mt-3 space-y-1.5 list-none p-0">
        {activeDepartments.map((dept, index) => {
          const percentage = displayTotal ? (dept.count / displayTotal) * 100 : 0;
          return (
            <li key={dept.name}>
              <button
                type="button"
                onMouseEnter={() => setActiveDept(index)}
                onMouseLeave={() => setActiveDept(null)}
                onClick={() => onSelectDepartment?.(dept.name)}
                className={`w-full flex items-center gap-2 py-1 px-1.5 rounded transition-colors text-left cursor-pointer ${
                  activeDept === index ? 'bg-[#f3f9f7]' : 'hover:bg-[#f8fafc]'
                }`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: dept.color }}
                />
                <span className="flex-1 min-w-0 text-[10.5px] text-[#092a32] truncate font-normal">
                  {dept.name}
                </span>
                <span className="text-[10.5px] text-[#466b82] font-medium w-4 text-right shrink-0">
                  {dept.count}
                </span>
                <span className="text-[9.5px] text-[#628097] w-9 text-right shrink-0">
                  {percentage.toFixed(1)}%
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
