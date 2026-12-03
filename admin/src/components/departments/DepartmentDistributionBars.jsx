import React from 'react';
import Card from '../common/Card';
import { Building2 } from 'lucide-react';

export default function DepartmentDistributionBars({ departments = [], total = 0 }) {
  return (
    <Card className="p-4 sm:p-5 flex flex-col justify-between">
      <div>
        <h2 className="flex items-center gap-2 text-xs font-bold text-[#092a32] mb-3">
          <Building2 className="w-4 h-4 text-[#087f6d]" />
          <span>Department Distribution</span>
        </h2>

        <ul className="space-y-3.5 list-none p-0 mt-2">
          {departments.map((dept) => {
            const percentage = total ? (dept.count / total) * 100 : 0;
            return (
              <li key={dept.id || dept.name}>
                <div className="flex items-baseline justify-between gap-2 text-[10.5px]">
                  <span className="flex-1 min-w-0 text-[#092a32] font-normal truncate">
                    {dept.name}
                  </span>
                  <strong className="font-semibold text-[#092a32] w-4 text-right shrink-0">
                    {dept.count}
                  </strong>
                  <span className="text-[9.5px] text-[#628097] w-9 text-right shrink-0">
                    {percentage.toFixed(1)}%
                  </span>
                </div>
                <div
                  className="h-[7px] w-full bg-[#edf6fa] rounded-full overflow-hidden mt-1.5"
                  role="progressbar"
                  aria-valuenow={percentage}
                  aria-valuemin="0"
                  aria-valuemax="100"
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: dept.color,
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </Card>
  );
}
