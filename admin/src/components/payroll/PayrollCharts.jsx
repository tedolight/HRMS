import React, { useState } from 'react';
import { TrendingUp, PieChart as PieChartIcon } from 'lucide-react';
import Card from '../common/Card';
import { monthLabel, summarizePayroll } from '../../utils/payrollCalculations';
import { formatCurrency } from '../../utils/formatters/formatCurrency';

export function PayrollTrend({ runs = [], month = '2026-11' }) {
  const [length, setLength] = useState(6);

  // Generate sequence of months ending at `month`
  const cursor = new Date(`${month}-01T12:00:00Z`);
  const points = [];
  for (let i = 0; i < length; i++) {
    const period = cursor.toISOString().slice(0, 7);
    const run = runs.find((item) => item.month === period);
    points.unshift({
      month: period,
      run,
      ...summarizePayroll(run),
    });
    cursor.setUTCMonth(cursor.getUTCMonth() - 1);
  }

  const max = Math.max(1, ...points.map((p) => p.gross || 0));

  return (
    <Card className="p-0 overflow-hidden">
      {/* Heading */}
      <div className="flex justify-between items-start p-5 sm:p-[20px_22px] border-b border-[#edf4f6]">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#075b53]">
            <TrendingUp size={20} className="text-[#039482]" />
            Payroll Overview
          </h2>
          <p className="text-xs text-[#69909e] mt-1">
            Gross salary and net pay by month.
          </p>
        </div>

        {/* Range Selector */}
        <div className="flex p-0.5 border border-[#dcecf0] rounded-[8px] bg-[#f9fcfc]">
          {[6, 12].map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => setLength(count)}
              className={`border-0 px-2.5 py-1 text-xs rounded-[5px] font-semibold transition-all cursor-pointer ${
                length === count
                  ? 'bg-[#078775] text-white shadow-[0_2px_4px_rgba(8,119,102,0.15)]'
                  : 'bg-transparent text-[#466b82] hover:text-[#092a32]'
              }`}
            >
              {count === 6 ? '6 Months' : '1 Year'}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex justify-end gap-4 px-6 pt-3 text-xs text-[#638694]">
        <span className="flex items-center gap-1.5">
          <i className="w-2.5 h-2.5 rounded-full bg-[#30ccb0] inline-block" />
          Gross payroll
        </span>
        <span className="flex items-center gap-1.5">
          <i className="w-2.5 h-2.5 rounded-full bg-[#075461] inline-block" />
          Net pay
        </span>
      </div>

      {/* Bar Chart Area */}
      <div
        className="flex gap-3 px-6 py-4 h-[230px] overflow-x-auto"
        role="img"
        aria-label={`Payroll trend for ${length} months ending ${monthLabel(month)}`}
      >
        {points.map((point) => (
          <div
            key={point.month}
            className="flex-1 min-w-[50px] flex flex-col text-center"
            title={
              point.run
                ? `${monthLabel(point.month)} · Gross ETB ${point.gross.toLocaleString()} · Net ETB ${point.net.toLocaleString()}`
                : `${monthLabel(point.month)} · No payroll recorded`
            }
          >
            <div className="flex-1 relative flex items-end justify-center border-b border-[#dcebef] bg-[repeating-linear-gradient(to_top,transparent_0,transparent_42px,#eef5f6_43px,transparent_44px)]">
              {point.run && point.gross > 0 ? (
                <>
                  <div
                    className="w-[64%] min-h-[4px] rounded-t-[5px] bg-gradient-to-t from-[#27c9ad] to-[#65e4d0] transition-all duration-300"
                    style={{ height: `${(point.gross / max) * 85}%` }}
                  />
                  <div
                    className="absolute w-[78%] h-[3px] bg-[#075563] rounded-[2px]"
                    style={{ bottom: `${(point.net / max) * 85}%` }}
                  >
                    <span className="block w-2 h-2 rounded-full bg-[#075563] mx-auto -mt-[2.5px]" />
                  </div>
                  <small className="absolute top-0 text-[10px] font-semibold text-[#315b68] whitespace-nowrap">
                    ETB {point.gross.toLocaleString()}
                  </small>
                </>
              ) : (
                <span className="self-center text-[#a4bdc6] text-sm">—</span>
              )}
            </div>
            <span className="text-[10px] text-[#446c82] pt-2.5 whitespace-nowrap">
              {monthLabel(point.month, true)}
            </span>
          </div>
        ))}
      </div>

      <p className="px-6 pb-4 text-[10px] text-[#628097]">
        Months without a recorded payroll are shown as —.
      </p>
    </Card>
  );
}

export function PayrollBreakdown({
  title = 'Payroll by Department',
  items = [],
  total = 0,
  subtitle = 'Gross payroll across departments',
}) {
  const colors = [
    '#0dbba0',
    '#438ef5',
    '#b786ed',
    '#ffbd55',
    '#54c8d6',
    '#8a9bb3',
  ];

  const visible = items.filter((item) => item.amount > 0);
  const segments = visible.map((item, index) => {
    const preceding = visible
      .slice(0, index)
      .reduce((sum, entry) => sum + entry.amount, 0);
    const start = total ? (preceding / total) * 100 : 0;
    const end = total ? ((preceding + item.amount) / total) * 100 : 0;
    return `${colors[index % colors.length]} ${start}% ${end}%`;
  });

  return (
    <Card className="p-0 overflow-hidden">
      <div className="flex justify-between items-start p-5 sm:p-[20px_22px] border-b border-[#edf4f6]">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#075b53]">
            <PieChartIcon size={20} className="text-[#039482]" />
            {title}
          </h2>
          <p className="text-xs text-[#69909e] mt-1">{subtitle}</p>
        </div>
      </div>

      <div className="p-6 flex gap-5 items-center flex-wrap justify-center sm:justify-start">
        {/* Donut Chart */}
        <div
          className="w-[156px] h-[156px] p-[25px] rounded-full shrink-0 relative flex items-center justify-center"
          style={{
            background: segments.length
              ? `conic-gradient(${segments.join(',')})`
              : '#e7f1f3',
          }}
          role="img"
          aria-label={`${title}: ETB ${total}`}
        >
          <div className="bg-white w-full h-full rounded-full flex flex-col items-center justify-center shadow-xs">
            <small className="text-[11px] text-[#507887]">ETB</small>
            <strong className="text-xl font-black text-[#173e4e] tracking-tight">
              {total.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </strong>
            <small className="text-[11px] text-[#507887]">Total</small>
          </div>
        </div>

        {/* Legend / Breakdown List */}
        <ul className="list-none p-0 m-0 flex-1 min-w-[135px] grid gap-3">
          {visible.map((item, index) => (
            <li
              key={item.name}
              className="flex items-baseline gap-2 text-xs leading-[1.45]"
            >
              <i
                className="w-2 h-2 rounded-full shrink-0"
                style={{ background: colors[index % colors.length] }}
              />
              <span className="flex-1 text-[#466b82]">{item.name}</span>
              <strong className="font-semibold text-[#092a32] whitespace-nowrap">
                {total ? ((item.amount / total) * 100).toFixed(1) : 0}%
              </strong>
            </li>
          ))}
        </ul>

        {!visible.length && (
          <p className="w-full text-center text-xs text-[#628097] mt-2">
            No amounts recorded for this month.
          </p>
        )}
      </div>
    </Card>
  );
}

export default { PayrollTrend, PayrollBreakdown };
