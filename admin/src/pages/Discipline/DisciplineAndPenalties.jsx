import React, { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { PageContainer, PageItem } from '../../components/common/PageTransition';
import {
  AlertTriangle,
  Plus,
  Trash2,
  Search,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Shield,
} from 'lucide-react';
import Card from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import Modal, { ModalActions } from '../../components/common/Modal';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import useAdminStore from '../../store';

const SANCTION_TYPES = [
  { value: 'Warning', label: 'Formal Written Warning', badge: 'bg-[#fff2d9] text-[#895b16]' },
  { value: 'Fine', label: 'Salary Deduction / Fine', badge: 'bg-[#ffe3e8] text-[#b4213e]' },
  { value: 'Suspension', label: 'Temporary Suspension', badge: 'bg-[#fdeaf0] text-[#a73955]' },
  { value: 'Termination', label: 'Employment Termination', badge: 'bg-[#fce4ec] text-[#880e4f]' },
];

export const DisciplineAndPenalties = () => {
  const storeActions = useAdminStore((state) => state.disciplinaryActions) || [];
  const employees = useAdminStore((state) => state.employees) || [];
  const addDisciplinaryAction = useAdminStore((state) => state.addDisciplinaryAction);
  const deleteDisciplinaryAction = useAdminStore((state) => state.deleteDisciplinaryAction);

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [formData, setFormData] = useState({
    employeeId: '',
    violation: '',
    sanction: 'Warning',
    date: '2026-11-20',
    description: '',
    status: 'Active',
  });

  // Default records mock if store is empty
  const defaultActions = useMemo(() => {
    if (storeActions.length > 0) return storeActions;
    return [
      {
        id: 'DIS-101',
        employeeId: '2121',
        employeeName: 'Tsedeke Wondimu',
        department: 'Cybersecurity & Quality Assurance',
        date: '2026-11-10',
        sanction: 'Warning',
        violation: 'Repeated late check-ins exceeding 25 minutes grace threshold',
        status: 'Active',
      },
      {
        id: 'DIS-102',
        employeeId: 'T2323',
        employeeName: 'Tedwodros Kifle',
        department: 'Cybersecurity & Quality Assurance',
        date: '2026-10-14',
        sanction: 'Fine',
        violation: 'Unscheduled absence without prior administrative notification',
        status: 'Resolved',
      },
    ];
  }, [storeActions]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return defaultActions.filter((r) => {
      return (
        !q ||
        r.employeeName?.toLowerCase().includes(q) ||
        r.employeeId?.toLowerCase().includes(q) ||
        r.violation?.toLowerCase().includes(q) ||
        r.department?.toLowerCase().includes(q) ||
        r.sanction?.toLowerCase().includes(q)
      );
    });
  }, [defaultActions, search]);

  // Pagination
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const visibleRows = filtered.slice((activePage - 1) * pageSize, activePage * pageSize);
  const startItem = totalItems ? (activePage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(activePage * pageSize, totalItems);

  const handleSave = (e) => {
    e.preventDefault();
    const emp = employees.find((e) => e.id === formData.employeeId);
    const newRecord = {
      ...formData,
      id: `DIS-${Date.now().toString().slice(-4)}`,
      employeeName: emp ? (emp.name || `${emp.firstName} ${emp.lastName}`) : 'Civil Servant',
      department: emp ? (emp.department || 'IT Services') : 'IT Services',
    };
    if (addDisciplinaryAction) {
      addDisciplinaryAction(newRecord);
      toast.success(`Recorded ${formData.sanction} for ${newRecord.employeeName}`);
    }
    setModalOpen(false);
    setFormData({
      employeeId: '',
      violation: '',
      sanction: 'Warning',
      date: '2026-11-20',
      description: '',
      status: 'Active',
    });
  };

  const handleConfirmDelete = () => {
    if (removing && deleteDisciplinaryAction) {
      deleteDisciplinaryAction(removing.id);
      toast.success(`Removed disciplinary record for ${removing.employeeName}`);
    }
    setRemoving(null);
  };

  return (
    <PageContainer className="space-y-6 pb-12 min-w-0">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-full bg-[#ffe9eb] text-[#d5152c] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#092a32] tracking-tight">
              Discipline &amp; Penalties Control
            </h1>
            <p className="text-xs text-[#628097] mt-0.5">
              Official civil service sanctions (Warning, Fine, Suspension, Termination) with activity history.
            </p>
          </div>
        </div>

        <div>
          <Button
            variant="primary"
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 bg-[#d5152c] hover:bg-[#b01023] text-white"
          >
            <Plus className="w-4 h-4" />
            <span>Record Disciplinary Action</span>
          </Button>
        </div>
      </div>

      {/* Main Table Card */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#092a32] flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#d5152c]" />
              <span>Disciplinary Records</span>
            </h2>
            <p className="text-xs text-[#628097] mt-0.5">
              Official sanctions logged by institutional HR compliance.
            </p>
          </div>
          <span className="text-xs text-[#628097] font-medium">
            {filtered.length} record{filtered.length === 1 ? '' : 's'} logged
          </span>
        </div>

        {/* Search */}
        <div className="flex items-center gap-3 mb-4 text-xs">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#658da0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by employee, department, or violation…"
              className="w-full h-10 pl-9 pr-3 text-xs border border-[#d6e4e8] rounded-lg text-[#092a32] placeholder-[#628097] bg-white focus:outline-none focus:border-[#d5152c]"
            />
          </div>
          {search && (
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setCurrentPage(1);
              }}
              className="text-xs h-10"
            >
              Clear search
            </Button>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto border border-[#edf3f6] rounded-lg">
          <table className="w-full text-left text-xs border-collapse min-w-[850px]">
            <thead>
              <tr className="bg-[#f6f9fb] text-[#5c768a] text-[9.5px] uppercase tracking-wider font-bold border-b border-[#e6eff2]">
                <th className="py-3 px-3.5 w-[18%]">EMPLOYEE</th>
                <th className="py-3 px-3.5 w-[20%]">DEPARTMENT</th>
                <th className="py-3 px-3.5 w-[14%]">INCIDENT DATE</th>
                <th className="py-3 px-3.5 w-[14%]">SANCTION</th>
                <th className="py-3 px-3.5 w-[22%]">REASON / DESCRIPTION</th>
                <th className="py-3 px-3.5 w-[10%]">STATUS</th>
                <th className="py-3 px-3.5 text-center w-[60px]">DELETE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3f6]">
              {visibleRows.map((r) => {
                const sObj = SANCTION_TYPES.find((s) => s.value === r.sanction);
                const badgeColor = sObj ? sObj.badge : 'bg-[#fff2d9] text-[#895b16]';

                return (
                  <tr key={r.id} className="hover:bg-[#f9fcfb] transition-colors">
                    <td className="py-3.5 px-3.5">
                      <strong className="block text-xs font-bold text-[#092a32]">
                        {r.employeeName}
                      </strong>
                      <span className="font-mono text-[10px] text-[#547082] block mt-0.5 font-semibold">
                        {r.employeeId}
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5 text-[#466b82] text-xs">
                      {r.department}
                    </td>
                    <td className="py-3.5 px-3.5 text-[#628097] text-xs whitespace-nowrap">
                      {r.date}
                    </td>
                    <td className="py-3.5 px-3.5">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold ${badgeColor}`}>
                        {r.sanction}
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5 text-[#466b82] text-[11px] leading-relaxed">
                      {r.violation || r.description}
                    </td>
                    <td className="py-3.5 px-3.5">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[9.5px] font-bold ${
                          r.status === 'Active'
                            ? 'bg-[#ffe3e8] text-[#b4213e]'
                            : 'bg-[#e0f7ec] text-[#08704c]'
                        }`}
                      >
                        {r.status || 'Active'}
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => setRemoving(r)}
                        className="p-1.5 text-[#628097] hover:text-[#b4213e] hover:bg-[#ffe3e8] rounded transition-colors inline-block"
                        title="Delete disciplinary action"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#628097]">
                    <AlertTriangle className="w-8 h-8 text-[#d5152c] mx-auto mb-2 opacity-50" />
                    <p className="font-bold text-sm text-[#092a32]">
                      {search ? 'No matching disciplinary records' : 'No disciplinary records found'}
                    </p>
                    <p className="text-xs mt-1">
                      {search ? 'Try another search term.' : 'Official sanctions and compliance actions appear here.'}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#edf3f6] mt-4 text-xs text-[#628097]">
          <span>
            Showing {startItem}–{endItem} of {totalItems} records
          </span>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span>Rows</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="h-8 px-2 border border-[#d6e4e8] rounded text-xs bg-white text-[#092a32] focus:outline-none"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={activePage <= 1}
                className="w-8 h-8 flex items-center justify-center border border-[#d6e4e8] rounded text-[#628097] hover:bg-[#f6f9fb] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2.5 font-bold text-[#092a32]">{activePage}</span>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={activePage >= totalPages}
                className="w-8 h-8 flex items-center justify-center border border-[#d6e4e8] rounded text-[#628097] hover:bg-[#f6f9fb] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Record Disciplinary Action Modal */}
      {modalOpen && (
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Record Disciplinary Action"
          subtitle="Log formal corrective sanction and civil service code of conduct violation"
          maxWidth="max-w-md"
        >
          <form onSubmit={handleSave} className="space-y-4 py-2 text-xs">
            <div>
              <label className="block text-xs font-semibold text-[#092a32] mb-1">
                Select Employee <span className="text-[#b65265]">*</span>
              </label>
              <select
                required
                value={formData.employeeId}
                onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#d5152c]"
              >
                <option value="">Choose an employee…</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name || `${emp.firstName} ${emp.lastName}`} ({emp.id})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#092a32] mb-1">
                  Sanction Type <span className="text-[#b65265]">*</span>
                </label>
                <select
                  value={formData.sanction}
                  onChange={(e) => setFormData({ ...formData, sanction: e.target.value })}
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#d5152c]"
                >
                  {SANCTION_TYPES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#092a32] mb-1">
                  Incident Date <span className="text-[#b65265]">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#d5152c]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#092a32] mb-1">
                Violation Details &amp; Summary <span className="text-[#b65265]">*</span>
              </label>
              <textarea
                rows="3"
                required
                value={formData.violation}
                onChange={(e) => setFormData({ ...formData, violation: e.target.value })}
                placeholder="State the observed code of conduct infraction…"
                className="w-full p-2.5 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#d5152c]"
              />
            </div>

            <ModalActions>
              <Button variant="secondary" size="sm" type="button" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                type="submit"
                className="bg-[#d5152c] hover:bg-[#b01023] text-white"
              >
                Log Disciplinary Record
              </Button>
            </ModalActions>
          </form>
        </Modal>
      )}

      {/* Confirmation Modal */}
      {removing && (
        <ConfirmationModal
          isOpen={!!removing}
          title="Delete Disciplinary Record?"
          message={`Are you sure you want to delete the sanction record for ${removing.employeeName}?`}
          confirmText="Delete Record"
          cancelText="Cancel"
          onConfirm={handleConfirmDelete}
          onCancel={() => setRemoving(null)}
        />
      )}
    </PageContainer>
  );
};

export default DisciplineAndPenalties;
