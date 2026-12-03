import React from 'react';
import { Wallet, Percent, Shield, Building, Users } from 'lucide-react';
import Card from '../common/Card';
import { formatCompactCurrency, formatCompactNumber } from '../../utils/formatters/formatCurrency';

export default function PayrollSummaryCards({ totals = {}, mode = 'overview' }) {
  const t = {
    gross: totals.gross || 0,
    incomeTax: totals.incomeTax || 0,
    pension: totals.pension || 0,
    net: totals.net || 0,
    employees: totals.employees || 0,
    totalDeductions: totals.totalDeductions || 0,
    otherDeductions: totals.otherDeductions || 0,
  };

  const cardGroups = {
    overview: [
      {
        label: 'Total Gross Salary',
        value: t.gross,
        icon: Wallet,
        tone: 'green',
        detail: `${t.employees} employees included`,
      },
      {
        label: 'Income Tax (ERCA)',
        value: t.incomeTax,
        icon: Percent,
        tone: 'blue',
        detail: 'Employee income tax',
      },
      {
        label: 'Employee Pension',
        value: t.pension,
        icon: Shield,
        tone: 'lavender',
        detail: 'Deducted from gross salary',
      },
      {
        label: 'Disbursable Net Salary',
        value: t.net,
        icon: Building,
        tone: 'green',
        detail: 'Amount for Finance to disburse',
      },
    ],
    report: [
      {
        label: 'Gross Payroll',
        value: t.gross,
        icon: Wallet,
        tone: 'green',
        detail: 'Monthly salary total',
      },
      {
        label: 'Total Deductions',
        value: t.totalDeductions,
        icon: Shield,
        tone: 'blue',
        detail: 'tax, pension, and other deductions',
      },
      {
        label: 'Net Pay',
        value: t.net,
        icon: Building,
        tone: 'lavender',
        detail: 'After employee deductions',
      },
      {
        label: 'Employees Included',
        value: t.employees,
        icon: Users,
        tone: 'amber',
        detail: 'Records in this payroll',
        isCount: true,
      },
    ],
    deductions: [
      {
        label: 'Total Deductions',
        value: t.totalDeductions,
        icon: Wallet,
        tone: 'green',
        detail: 'Employee deductions',
      },
      {
        label: 'Income Tax',
        value: t.incomeTax,
        icon: Percent,
        tone: 'blue',
        detail: 'Progressive income tax',
      },
      {
        label: 'Pension Deductions',
        value: t.pension,
        icon: Shield,
        tone: 'lavender',
        detail: 'Employee pension contribution',
      },
      {
        label: 'Other Deductions',
        value: t.otherDeductions,
        icon: Users,
        tone: 'amber',
        detail: 'Additional contributions',
      },
    ],
  };

  const toneClasses = {
    green: 'text-[#0b8972] bg-[#e3f5f0]',
    blue: 'text-[#4b8397] bg-[#eaf2f7]',
    lavender: 'text-[#7566ba] bg-[#f0edfb]',
    amber: 'text-[#a36b0d] bg-[#fff5dd]',
  };

  const cards = cardGroups[mode] || cardGroups.overview;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Payroll totals">
      {cards.map((card) => {
        const IconComponent = card.icon;
        return (
          <Card
            as="article"
            key={card.label}
            className="flex items-center gap-3.5 p-5 sm:p-6 border-[#dcedf1] bg-gradient-to-br from-white to-[#f8ffff] overflow-hidden min-w-0"
          >
            <span
              className={`inline-flex items-center justify-center shrink-0 rounded-full w-[51px] h-[51px] ${
                toneClasses[card.tone] || toneClasses.green
              }`}
            >
              <IconComponent size={25} />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[12.5px] font-medium text-[#35647a] leading-snug">
                {card.label}
              </h2>
              <strong
                className="block my-1 text-lg sm:text-xl font-bold tracking-tight text-[#102f43] tabular-nums whitespace-nowrap"
                title={
                  card.isCount
                    ? String(card.value)
                    : `ETB ${Number(card.value || 0).toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}`
                }
              >
                {card.isCount
                  ? formatCompactNumber(card.value)
                  : formatCompactCurrency(card.value, 'ETB')}
              </strong>
              <small className="text-[#6d92a0] text-[11px] block leading-snug">
                {card.detail}
              </small>
            </div>
          </Card>
        );
      })}
    </section>
  );
}

export { PayrollSummaryCards };
