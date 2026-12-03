import React, { useState } from 'react';
import { toast } from 'sonner';
import { PageContainer, PageItem } from '../../components/common/PageTransition';
import {
  Calculator,
  Search,
  Plus,
  Clock,
  Info,
  Check,
} from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import PayrollHeading from '../../components/payroll/PayrollHeading';
import PayrollLockNotice from '../../components/payroll/PayrollLockNotice';
import PayrollSummaryCards from '../../components/payroll/PayrollSummaryCards';
import DeductionsTable from '../../components/payroll/DeductionsTable';
import AddDeductionModal from '../../components/payroll/AddDeductionModal';
import { PayrollBreakdown } from '../../components/payroll/PayrollCharts';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import {
  summarizePayroll,
  monthLabel,
} from '../../utils/payrollCalculations';
import useAdminStore from '../../store';

export const Deductions = () => {
  const [selectedMonth, setSelectedMonth] = useState('2026-11');
  const [search, setSearch] = useState('');
  const [editorDeduction, setEditorDeduction] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const months = [
    '2026-11',
    '2026-10',
    '2026-09',
    '2026-08',
    '2026-07',
    '2026-06',
  ];

  const payrollRuns = useAdminStore((state) => state.payrollRuns) || [];
  const employees = useAdminStore((state) => state.employees) || [];
  const storeDeductions = useAdminStore((state) => state.deductions) || [];
  const addDeduction = useAdminStore((state) => state.addDeduction);
  const deleteDeduction = useAdminStore((state) => state.deleteDeduction);

  const currentRun = payrollRuns.find((r) => r.month === selectedMonth);
  const locked = currentRun && currentRun.status !== 'GENERATED';
  const totals = summarizePayroll(currentRun);

  // Default policy deductions that apply each month
  const statutoryDeductions = [
    {
      id: 'statutory-tax',
      name: 'Income Tax',
      type: 'incomeTax',
      description: 'Progressive ERCA civil servant income tax bands',
      kind: 'automatic',
      appliesTo: 'all',
      active: true,
    },
    {
      id: 'statutory-pension',
      name: 'Pension Contribution',
      type: 'pension',
      description: 'Statutory civil service pension fund contribution',
      kind: 'percent',
      value: 7,
      appliesTo: 'all',
      active: true,
    },
  ];

  const allDeductions = [...statutoryDeductions, ...storeDeductions];

  const filteredDeductions = allDeductions.filter((item) =>
    `${item.name} ${item.description || ''}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  const handleSaveDeduction = (values) => {
    const isEdit = Boolean(values.id && !values.id.startsWith('statutory-'));
    if (isEdit) {
      deleteDeduction(values.id);
    }
    addDeduction(values);
    toast.success(`${isEdit ? 'Updated' : 'Added'} deduction "${values.name}"`);
    setEditorDeduction(null);
  };

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      const name = deleteTarget.name;
      deleteDeduction(deleteTarget.id);
      toast.success(`Removed deduction "${name}"`);
      setDeleteTarget(null);
    }
  };

  const activity = [
    { id: 'act-1', name: 'Statutory Pension Contribution (7%)', action: 'Deduction active', at: '2026-11-01T08:00:00Z' },
    { id: 'act-2', name: 'ERCA Income Tax Schedule 2026', action: 'Tax schedule verified', at: '2026-10-30T14:30:00Z' },
  ];

  return (
    <PageContainer className="space-y-[22px] text-[#153a48]">
      {/* Top Heading */}
      <PayrollHeading
        title="Deductions"
        description="Income tax, pension, and other employee deductions."
        month={selectedMonth}
        months={months}
        onMonthChange={(m) => setSelectedMonth(m)}
        icon="calculator"
        disabled={false}
      />

      {/* Lock Notice */}
      <PayrollLockNotice
        run={currentRun}
        currentMonth="2026-11"
        onMonthChange={(m) => setSelectedMonth(m)}
      />

      {/* 4 Stat Cards in Deductions Mode */}
      <PayrollSummaryCards totals={totals} mode="deductions" />

      {/* Two Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.8fr)_minmax(320px,1fr)] gap-5 items-start">
        {/* Deductions List Card */}
        <Card className="p-0 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-[20px_22px] border-b border-[#edf4f6]">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#075b53]">
                <Calculator size={20} className="text-[#039482]" />
                Deductions List
              </h2>
              <p className="text-xs text-[#69909e] mt-1">
                Edit or manage deductions for {monthLabel(selectedMonth)}.
              </p>
            </div>
            <Button
              type="button"
              disabled={locked}
              onClick={() => setEditorDeduction({})}
            >
              <Plus size={16} />
              Add Deduction
            </Button>
          </div>

          <div className="p-4 sm:p-[14px_22px]">
            <label className="flex items-center gap-2 max-w-[350px] border border-[#e3eef2] rounded-[6px] px-2.5 py-1.5 text-[#658da0] bg-white focus-within:outline-2 focus-within:outline-[#087f6d]">
              <Search size={16} className="text-[#628097] shrink-0" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search deductions…"
                className="w-full bg-transparent border-0 outline-none text-xs text-[#092a32]"
              />
            </label>
          </div>

          <DeductionsTable
            deductions={filteredDeductions}
            locked={locked}
            onEdit={(item) => setEditorDeduction(item)}
            onDelete={(item) => setDeleteTarget(item)}
            onToggle={(item) => {}}
          />

          <p className="p-4 sm:p-[18px_22px] text-[#7795a1] text-xs leading-[1.7] border-t border-[#edf4f6]">
            {filteredDeductions.length} deductions shown for {monthLabel(selectedMonth)}.
          </p>
        </Card>

        {/* Right Stack: Deduction Summary Donut & Activity */}
        <div className="space-y-5">
          <PayrollBreakdown
            title="Deduction Summary"
            subtitle="Amounts in this month’s recorded payroll"
            total={totals.totalDeductions}
            items={[
              { name: 'Income tax', amount: totals.incomeTax },
              { name: 'Pension', amount: totals.pension },
              { name: 'Other', amount: totals.otherDeductions },
            ]}
          />

          <Card className="p-0 overflow-hidden">
            <div className="p-5 sm:p-[20px_22px] border-b border-[#edf4f6]">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#075b53]">
                <Clock size={20} className="text-[#039482]" />
                Recent Activity
              </h2>
            </div>
            <ol className="divide-y divide-[#edf4f6] px-5 sm:px-6 list-none m-0">
              {activity.map((entry) => (
                <li key={entry.id} className="flex items-start gap-3 py-4">
                  <span className="inline-flex items-center justify-center shrink-0 rounded-full w-[34px] h-[34px] bg-[#d6f7ed] text-[#008675] mt-0.5">
                    <Check size={16} />
                  </span>
                  <div>
                    <strong className="block text-xs font-semibold text-[#092a32]">
                      {entry.name}
                    </strong>
                    <p className="text-[#7798a5] text-[11px] mt-0.5">
                      {entry.action}
                    </p>
                    <small className="text-[#9ab1ba] text-[10px]">
                      {new Date(entry.at).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })} EAT
                    </small>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>

      {/* Bottom Info Banner */}
      <div className="flex items-start gap-3 p-4 sm:p-[18px_22px] bg-[#e8f8f4] border border-[#d2eee8] rounded-[10px] text-[#517f8c] text-xs leading-[1.7]">
        <Info size={20} className="text-[#079b87] shrink-0 mt-0.5" />
        <p className="m-0">
          {currentRun
            ? 'Amounts above come from the saved payroll. Deduction changes update this month’s generated payroll.'
            : 'Deduction amounts will be calculated when you generate payroll.'}{' '}
          Employer pension (11%) is an employer cost and does not reduce net pay.
        </p>
      </div>

      {/* Add / Edit Deduction Modal */}
      {editorDeduction && (
        <AddDeductionModal
          deduction={editorDeduction.id ? editorDeduction : null}
          month={selectedMonth}
          employees={employees}
          onSave={handleSaveDeduction}
          onClose={() => setEditorDeduction(null)}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <ConfirmationModal
          isOpen={Boolean(deleteTarget)}
          title="Delete deduction?"
          confirmLabel="Delete Deduction"
          variant="danger"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        >
          <p>
            Delete <strong>{deleteTarget.name}</strong> from {monthLabel(selectedMonth)}?
          </p>
          <p className="mt-2 text-xs text-[#628097]">
            Any generated payroll will be updated. Use Deactivate instead if you want to apply this deduction again later.
          </p>
        </ConfirmationModal>
      )}
    </PageContainer>
  );
};

export default Deductions;
