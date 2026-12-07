import { useMemo, useState } from 'react';
import Card from '../common/Card';
import useAdminStore from '../../store';

const EMPTY_LIST = [];

const SERIES = [
  { key: 'present', label: 'Present', color: '#00b56b' },
  { key: 'absent', label: 'Absent', color: '#ff3e68' },
  { key: 'late', label: 'Late', color: '#ffbc3d' },
];

function formatShortDate(isoDate) {
  if (!isoDate) return '';
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export const AttendanceSummaryChart = ({ onViewLog }) => {
  const attendanceRecords = useAdminStore((state) => state.attendanceRecords) || EMPTY_LIST;
  const employees = useAdminStore((state) => state.employees) || EMPTY_LIST;
  const [activeDay, setActiveDay] = useState(null);
  const [hiddenSeries, setHiddenSeries] = useState({});

  const days = useMemo(() => {
    const byDate = new Map();
    attendanceRecords.forEach((rec) => {
      const dateStr = String(rec.date || '').slice(0, 10);
      if (!dateStr) return;
      if (!byDate.has(dateStr)) {
        byDate.set(dateStr, { date: dateStr, present: 0, absent: 0, late: 0 });
      }
      const entry = byDate.get(dateStr);
      const st = String(rec.status || '').toLowerCase();
      if (st === 'late') entry.late += 1;
      else if (st === 'absent') entry.absent += 1;
      else if (st === 'present') entry.present += 1;
    });

    const sortedDates = Array.from(byDate.keys()).sort();
    const recentDates = sortedDates.slice(-7);

    if (recentDates.length > 0) {
      return recentDates.map((dateStr) => {
        const entry = byDate.get(dateStr);
        return {
          ...entry,
          label: formatShortDate(dateStr),
        };
      });
    }

    // Fallback when no attendance logs exist yet: show last 7 calendar days with 0s
    const today = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      const iso = d.toISOString().slice(0, 10);
      return {
        date: iso,
        label: formatShortDate(iso),
        present: 0,
        absent: 0,
        late: 0,
      };
    });
  }, [attendanceRecords]);

  const maxY = useMemo(() => {
    const highest = days.reduce(
      (max, d) => Math.max(max, d.present, d.absent, d.late),
      0
    );
    const baseline = Math.max(5, employees.length, highest);
    return Math.ceil(baseline / 5) * 5;
  }, [days, employees.length]);

  const yTicks = useMemo(() => {
    const step = maxY / 5;
    return [5, 4, 3, 2, 1, 0].map((i) => Math.round(i * step));
  }, [maxY]);

  const getY = (val) => 190 - (val / (maxY || 1)) * 170;
  const getX = (idx) => {
    if (days.length <= 1) return 275;
    return 30 + (idx / (days.length - 1)) * 485;
  };

  const buildPoints = (key) =>
    days.map((d, i) => `${getX(i)},${getY(d[key])}`).join(' ');

  const presentPoints = buildPoints('present');
  const areaPoints =
    days.length > 0
      ? `${getX(0)},190 ${presentPoints} ${getX(days.length - 1)},190`
      : '';

  const toggleSeries = (key) => {
    setHiddenSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <Card className="p-6 flex flex-col h-full min-h-[310px]">
      {/* Heading */}
      <div className="flex items-start justify-between gap-3 mb-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-[#0a4738]">Attendance Overview</h3>
            {onViewLog && (
              <button
                type="button"
                onClick={onViewLog}
                className="text-[11px] font-semibold text-[#0d6b52] hover:underline cursor-pointer"
              >
                View log
              </button>
            )}
          </div>
          <p className="text-xs text-[#7c988e] font-medium">
            {attendanceRecords.length > 0
              ? `Last ${days.length} recorded day${days.length === 1 ? '' : 's'} (${attendanceRecords.length} logs)`
              : 'No attendance logs recorded yet'}
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs text-[#7c988e]">
          {SERIES.map((item) => {
            const isHidden = !!hiddenSeries[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => toggleSeries(item.key)}
                className={`flex items-center gap-1.5 cursor-pointer transition-opacity ${
                  isHidden ? 'opacity-40 line-through' : 'opacity-100'
                }`}
                title={`Toggle ${item.label}`}
              >
                <i className="w-2 h-2 rounded-full" style={{ background: item.color }} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Line Chart */}
      <div className="flex-1 grid grid-cols-[26px_minmax(0,1fr)] gap-2 pt-1">
        {/* Y-Axis */}
        <div className="flex flex-col justify-between text-[10px] text-[#628097] text-right py-1 select-none">
          {yTicks.map((v) => (
            <span key={v}>{v}</span>
          ))}
        </div>

        {/* SVG Canvas */}
        <div className="relative w-full h-[180px]" onMouseLeave={() => setActiveDay(null)}>
          <svg className="w-full h-full" viewBox="0 0 540 200" preserveAspectRatio="none">
            <defs>
              <linearGradient id="attGreenGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid lines */}
            {yTicks.map((val) => (
              <line
                key={val}
                x1="20"
                y1={getY(val)}
                x2="530"
                y2={getY(val)}
                stroke="#eef3f6"
                strokeWidth="1"
              />
            ))}

            {/* Present Area Fill */}
            {!hiddenSeries.present && areaPoints && (
              <polygon points={areaPoints} fill="url(#attGreenGrad)" />
            )}

            {/* Series Lines */}
            {SERIES.map((s) => {
              if (hiddenSeries[s.key]) return null;
              return (
                <polyline
                  key={s.key}
                  points={buildPoints(s.key)}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={s.key === 'present' ? '2.2' : '1.8'}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              );
            })}

            {/* Points */}
            {days.map((d, i) => (
              <g key={d.date || i}>
                {SERIES.map((s) => {
                  if (hiddenSeries[s.key]) return null;
                  return (
                    <circle
                      key={s.key}
                      cx={getX(i)}
                      cy={getY(d[s.key])}
                      r={activeDay === i ? 4.5 : 3}
                      fill="#ffffff"
                      stroke={s.color}
                      strokeWidth="2"
                      className="cursor-pointer transition-all"
                      onMouseEnter={() => setActiveDay(i)}
                      onClick={() => onViewLog?.()}
                    />
                  );
                })}
              </g>
            ))}
          </svg>

          {/* Hover tooltip */}
          {activeDay !== null && days[activeDay] && (
            <div
              className="absolute bg-[#0a4738] text-white text-[10px] px-2.5 py-1.5 rounded-lg shadow-md pointer-events-none -translate-x-1/2 -top-2 whitespace-nowrap z-10"
              style={{ left: `${Math.min(88, Math.max(12, (getX(activeDay) / 540) * 100))}%` }}
            >
              <div className="font-semibold mb-0.5">{days[activeDay].label}</div>
              <div className="flex items-center gap-2">
                <span className="text-[#6ee7b7]">P: {days[activeDay].present}</span>
                <span className="text-[#fda4af]">A: {days[activeDay].absent}</span>
                <span className="text-[#fde68a]">L: {days[activeDay].late}</span>
              </div>
            </div>
          )}

          {/* X-Axis Labels */}
          <div className="flex justify-between text-[10px] text-[#628097] px-3 pt-1 select-none">
            {days.map((d, i) => (
              <span key={d.date || i} className="text-center">
                {d.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default AttendanceSummaryChart;
