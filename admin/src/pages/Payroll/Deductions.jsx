import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { PageContainer } from '../../components/common/PageTransition';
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
  currentPayrollMonth,
  payrollMonthOptions,
} from '../../utils/payrollCalculations';
import useAdminStore from '../../store';
import api from '../../services/api/api';

export const Deductions = ({ initialMonth }) => {
  const currentMonth = currentPayrollMonth();
  const [selectedMonth, setSelectedMonth] = useState(
    /^\d{4}-(0[1-9]|1[0-2])$/.test(initialMonth ?? '') ? initialMonth : currentMonth
  );
  const [search, setSearch] = useState('');
  const [editorDeduction, setEditorDeduction] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [listing, setListing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);

  const payrollRuns = useAdminStore((state) => state.payrollRuns) || [];
  const employees = useAdminStore((state) => state.employees) || [];
  const hydrateFromBackend = useAdminStore((state) => state.hydrateFromBackend);
  const endpoint = `/admin/payroll/deductions/${selectedMonth}`;
  useEffect(() => {
    const controller = new AbortController();
    api.get(endpoint, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setListing({ ...data, month: selectedMonth });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setListing({ error: error.message, month: selectedMonth });
      });
    return () => controller.abort();
  }, [endpoint, selectedMonth, retry]);

  const months = payrollMonthOptions(currentMonth, [selectedMonth, ...payrollRuns.map((run) => run.month)]);
  const currentRun = payrollRuns.find((r) => r.month === selectedMonth);
  const currentListing = listing?.month === selectedMonth ? listing : null;
  const locked = !currentListing || currentListing.error || currentListing.locked;
  const totals = summarizePayroll(currentRun);

  const filteredDeductions = (currentListing?.deductions || []).filter((item) =>
    `${item.name} ${item.description || ''}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  const saveChange = async (method, id, data) => {
    setBusy(true);
    try {
      const url = id ? `${endpoint}/${encodeURIComponent(id)}` : endpoint;
      const response = await api.request({ method, url, data });
      setListing({ ...response.data, month: selectedMonth });
      hydrateFromBackend();
    } finally {
      setBusy(false);
    }
  };

  const handleSaveDeduction = async (values) => {
    await saveChange(values.id ? 'PUT' : 'POST', values.id, values);
    toast.success(`${values.id ? 'Updated' : 'Added'} deduction "${values.name}"`);
    setEditorDeduction(null);
  };

  const handleConfirmDelete = async () => {
    try {
      await saveChange('DELETE', deleteTarget.id);
      toast.success(`Removed deduction "${deleteTarget.name}"`);
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleToggleDeduction = async (deduction) => {
    if (locked || busy) return;
    const active = deduction.active === false;
    try {
      await saveChange('PATCH', deduction.id, { active });
      toast.success(`${active ? 'Reactivated' : 'Deactivated'} "${deduction.name}"`);
    } catch (error) {
      toast.error(error.message);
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
        disabled={busy}
      />

      {/* Lock Notice */}
      <PayrollLockNotice
        run={currentRun}
        currentMonth={currentMonth}
        onMonthChange={(m) => setSelectedMonth(m)}
      />
      {currentRun?.deductionsChanged && <p role="status" className="text-sm">
        The summary shows the saved draft. Regenerate payroll to apply the latest deductions.
      </p>}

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
              disabled={locked || busy}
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

          {!currentListing && <p role="status" className="p-4 text-sm">Loading deductions…</p>}
          {currentListing?.error && <p role="alert" className="p-4 text-sm">
            {currentListing.error}{' '}
            <Button size="sm" variant="secondary" onClick={() => setRetry((attempt) => attempt + 1)}>Retry</Button>
          </p>}
          {currentListing?.deductions && <DeductionsTable
            deductions={filteredDeductions}
            locked={locked}
            busy={busy}
            onEdit={(item) => setEditorDeduction(item)}
            onDelete={(item) => setDeleteTarget(item)}
            onToggle={handleToggleDeduction}
          />}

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
          Changes apply to this month the next time payroll is generated.
          Employer pension is an employer cost and does not reduce net pay.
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
          confirmText="Delete Deduction"
          variant="danger"
          onClose={() => { if (!busy) setDeleteTarget(null); }}
          onConfirm={handleConfirmDelete}
          loading={busy}
          message={`Remove "${deleteTarget.name}" from ${monthLabel(selectedMonth)}?`}
        />
      )}
    </PageContainer>
  );
};

export default Deductions;
