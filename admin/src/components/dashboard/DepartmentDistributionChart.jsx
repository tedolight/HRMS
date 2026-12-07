import { useMemo, useState } from 'react';
import Card from '../common/Card';
import useAdminStore from '../../store';

const EMPTY_LIST = [];

const DEPT_COLORS = [
  '#0d6b52',
  '#39aa97',
  '#ffc447',
  '#429aeb',
  '#ef79b5',
  '#9a9eea',
];

export const DepartmentDistributionChart = ({ onNavigate }) => {
  const departments = useAdminStore((state) => state.departments) || EMPTY_LIST;
  const employees = useAdminStore((state) => state.employees) || EMPTY_LIST;
  const [activeIdx, setActiveIdx] = useState(null);

  const chartDepartments = useMemo(() => {
    const matchedEmpIds = new Set();
    const rows = departments.map((dept, index) => {
      const matched = employees.filter(
        (emp) =>
          emp.department === dept.name ||
          String(emp.departmentId) === String(dept.id)
      );
      matched.forEach((emp) => matchedEmpIds.add(emp.id));
      return {
        id: dept.id,
        name: dept.name,
        count: matched.length,
        color: DEPT_COLORS[index % DEPT_COLORS.length],
      };
    });

    // Include any employees whose department is not in the departments list so total always matches 100%
    const extraGroups = new Map();
    employees.forEach((emp) => {
      if (matchedEmpIds.has(emp.id)) return;
      const deptName = emp.department || 'Unassigned';
      extraGroups.set(deptName, (extraGroups.get(deptName) || 0) + 1);
    });

    extraGroups.forEach((count, name) => {
      rows.push({
        id: `extra-${name}`,
        name,
        count,
        color: DEPT_COLORS[rows.length % DEPT_COLORS.length],
      });
    });

    return rows.filter((d) => d.count > 0);
  }, [departments, employees]);

  const total = useMemo(
    () => chartDepartments.reduce((sum, d) => sum + d.count, 0),
    [chartDepartments]
  );

  const activeDept = activeIdx !== null ? chartDepartments[activeIdx] : null;

  const handleSelectDept = (deptName) => {
    if (!onNavigate) return;
    onNavigate(`/employees?search=${encodeURIComponent(deptName)}`);
  };

  return (
    <Card className="p-6 flex flex-col h-full min-h-[310px]">
      {/* Heading */}
      <div className="flex items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-bold text-[#0a4738]">Employee Distribution</h3>
          <p className="text-xs text-[#7c988e] font-medium">By Department</p>
        </div>
        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('/departments')}
            className="text-[11px] font-semibold text-[#0d6b52] hover:underline cursor-pointer"
          >
            Manage
          </button>
        )}
      </div>

      <div className="flex-1 flex items-center justify-center gap-4 flex-wrap sm:flex-nowrap">
        {/* SVG Donut */}
        <div
          className="relative w-[130px] h-[130px] shrink-0"
          onMouseLeave={() => setActiveIdx(null)}
        >
          <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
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
            {chartDepartments.map((dept, idx) => {
              const pct = total ? (dept.count / total) * 100 : 0;
              const prevTotal = chartDepartments
                .slice(0, idx)
                .reduce((s, d) => s + d.count, 0);
              const offset = total ? (prevTotal / total) * 100 : 0;

              return (
                <circle
                  key={dept.id || dept.name}
                  cx="100"
                  cy="100"
                  r="78"
                  fill="none"
                  stroke={dept.color}
                  strokeWidth="32"
                  pathLength="100"
                  strokeDasharray={`${Math.max(0, pct - 0.5)} ${100 - Math.max(0, pct - 0.5)}`}
                  strokeDashoffset={-offset}
                  className={`transition-opacity duration-150 cursor-pointer ${
                    activeIdx !== null && activeIdx !== idx ? 'opacity-40' : 'opacity-100'
                  }`}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => handleSelectDept(dept.name)}
                >
                  <title>{`${dept.name}: ${dept.count} (${pct.toFixed(1)}%)`}</title>
                </circle>
              );
            })}
          </svg>

          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-2 text-center">
            <strong className="text-2xl font-black text-[#0a4738] leading-none">
              {activeDept ? activeDept.count : total}
            </strong>
            <span className="text-[10px] font-bold text-[#7c988e] mt-0.5 truncate max-w-[78px]">
              {activeDept ? activeDept.name : 'Total'}
            </span>
          </div>
        </div>

        {/* Legend list */}
        <ul className="flex-1 flex flex-col gap-1 min-w-0 p-0 m-0 list-none">
          {chartDepartments.map((dept, idx) => {
            const pct = total ? ((dept.count / total) * 100).toFixed(0) : 0;
            return (
              <li key={dept.id || dept.name}>
                <button
                  type="button"
                  className={`flex items-center gap-2 w-full py-1 px-1.5 rounded text-[11px] text-left transition-colors cursor-pointer ${
                    activeIdx === idx ? 'bg-[#f3f9f7]' : 'hover:bg-[#f3f9f7]'
                  }`}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onMouseLeave={() => setActiveIdx(null)}
                  onClick={() => handleSelectDept(dept.name)}
                >
                  <i
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ background: dept.color }}
                  />
                  <span className="flex-1 truncate text-[#092a32] font-medium">
                    {dept.name}
                  </span>
                  <span className="text-[#628097] text-[10.5px] font-semibold w-5 text-right shrink-0">
                    {dept.count}
                  </span>
                  <span className="text-[#628097] text-[10.5px] w-8 text-right shrink-0">
                    {pct}%
                  </span>
                </button>
              </li>
            );
          })}
          {chartDepartments.length === 0 && (
            <li className="text-xs text-[#7c988e] py-4 text-center">
              No department data yet.
            </li>
          )}
        </ul>
      </div>
    </Card>
  );
};

export default DepartmentDistributionChart;
