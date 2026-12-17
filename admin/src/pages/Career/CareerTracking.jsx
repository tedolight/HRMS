import React, { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { PageContainer, PageItem } from '../../components/common/PageTransition';
import {
  TrendingUp,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Award,
  Calendar,
} from 'lucide-react';
import Card from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import Modal, { ModalActions } from '../../components/common/Modal';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import useAdminStore from '../../store';

const MILESTONE_TYPES = [
  { value: 'PROMOTION', label: 'Promotion', badge: 'bg-[#e0f5ed] text-[#076755]' },
  { value: 'STEP_INCREMENT', label: 'Step Increment', badge: 'bg-[#f0e8fb] text-[#6d45a3]' },
  { value: 'GRADE_CHANGE', label: 'Grade Change', badge: 'bg-[#e0ecfc] text-[#245389]' },
  { value: 'AWARD_MILESTONE', label: 'Achievement Milestone', badge: 'bg-[#fff5bf] text-[#8d5700]' },
];

const emptyGradeLabels = {
  loading: 'Loading job grades…',
  ready: 'No grades available',
  unavailable: 'Could not load job grades',
  stale: 'Could not refresh job grades',
};

export const CareerTracking = ({ onNavigate }) => {
  const storeMilestones = useAdminStore((state) => state.careerMilestones) || [];
  const employees = useAdminStore((state) => state.employees) || [];
  const grades = useAdminStore((state) => state.grades);
  const gradeStatus = useAdminStore((state) => state.gradeStatus);
  const addCareerMilestone = useAdminStore((state) => state.addCareerMilestone);
  const cancelCareerMilestone = useAdminStore((state) => state.cancelCareerMilestone);

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [cancellingItem, setCancellingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [formData, setFormData] = useState({
    employeeId: '',
    milestoneType: 'PROMOTION',
    newGrade: '',
    effectiveDate: new Date().toISOString().slice(0, 10),
    description: '',
  });

  const selectedEmployee = employees.find((employee) => String(employee.id) === formData.employeeId);
  const selectedGrade = grades.find((grade) => grade.name === formData.newGrade);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return storeMilestones.filter((m) => {
      return (
        !q ||
        m.employeeName?.toLowerCase().includes(q) ||
        String(m.employeeId ?? '').toLowerCase().includes(q) ||
        (m.milestoneType || m.eventType)?.toLowerCase().includes(q) ||
        m.newGrade?.toLowerCase().includes(q)
      );
    });
  }, [storeMilestones, search]);

  // Pagination
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const visibleRows = filtered.slice((activePage - 1) * pageSize, activePage * pageSize);
  const startItem = totalItems ? (activePage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(activePage * pageSize, totalItems);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addCareerMilestone(formData);
      toast.success('Career milestone saved.');
      setModalOpen(false);
      setFormData({
        employeeId: '',
        milestoneType: 'PROMOTION',
        newGrade: '',
        effectiveDate: new Date().toISOString().slice(0, 10),
        description: '',
      });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelScheduled = async () => {
    setSaving(true);
    try {
      await cancelCareerMilestone(cancellingItem.id);
      toast.success('Career milestone cancelled.');
      setCancellingItem(null);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageContainer className="space-y-6 pb-12 min-w-0">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-full bg-[#d8f8ee] text-[#05695c] flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#092a32] tracking-tight">
              Career Milestones &amp; Promotions
            </h1>
            <p className="text-xs text-[#628097] mt-0.5">
              Record and review promotions, grade changes, and step increments.
            </p>
          </div>
        </div>

        <div>
          <Button
            variant="primary"
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Record Promotion / Step</span>
          </Button>
        </div>
      </div>

      {/* Main Table Card */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#092a32] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#087f6d]" />
              <span>Career Milestones</span>
            </h2>
            <p className="text-xs text-[#628097] mt-0.5">
              Promotions, grade adjustments, and civil career advancement track.
            </p>
          </div>
          <span className="text-xs text-[#628097] font-medium">
            {filtered.length} milestone{filtered.length === 1 ? '' : 's'} recorded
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
              placeholder="Search by employee name or ID…"
              className="w-full h-10 pl-9 pr-3 text-xs border border-[#d6e4e8] rounded-lg text-[#092a32] placeholder-[#628097] bg-white focus:outline-none focus:border-[#087f6d]"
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
                <th className="py-3 px-3.5 w-[16%]">MILESTONE TYPE</th>
                <th className="py-3 px-3.5 w-[15%]">PREVIOUS GRADE</th>
                <th className="py-3 px-3.5 w-[17%]">NEW GRADE</th>
                <th className="py-3 px-3.5 w-[14%]">EFFECTIVE DATE</th>
                <th className="py-3 px-3.5 w-[20%]">DESCRIPTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3f6]">
              {visibleRows.map((m) => {
                const typeObj = MILESTONE_TYPES.find((t) => t.value === m.milestoneType);
                const badgeColor = typeObj ? typeObj.badge : 'bg-[#e0f5ed] text-[#076755]';

                return (
                  <tr key={m.id} className="hover:bg-[#f9fcfb] transition-colors">
                    <td className="py-3.5 px-3.5">
                      <strong className="block text-xs font-bold text-[#092a32]">
                        {m.employeeName}
                      </strong>
                      <span className="font-mono text-[10px] text-[#547082] block mt-0.5 font-semibold">
                        {m.employeeId}
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold ${badgeColor}`}>
                        {typeObj ? typeObj.label : (m.milestoneType || m.eventType)}
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5 text-[#628097] text-xs">
                      {m.previousGrade || '—'}
                    </td>
                    <td className="py-3.5 px-3.5 font-bold text-[#087f6d] text-xs">
                      {m.newGrade}
                    </td>
                    <td className="py-3.5 px-3.5 text-xs whitespace-nowrap">
                      <span className="font-semibold text-[#092a32] block">
                        {m.effectiveDate}
                      </span>
                      <span
                        className={`text-[9.5px] font-medium block mt-0.5 ${
                          m.status === 'SCHEDULED'
                            ? 'text-[#245389]'
                            : m.status === 'NEEDS_REVIEW'
                            ? 'text-[#a64b0a]'
                            : 'text-[#628097]'
                        }`}
                      >
                        {m.status}
                      </span>
                      {m.status === 'SCHEDULED' && (
                        <button
                          type="button"
                          onClick={() => setCancellingItem(m)}
                          className="text-[10px] text-[#b4213e] hover:underline block mt-0.5"
                        >
                          Cancel plan
                        </button>
                      )}
                    </td>
                    <td className="py-3.5 px-3.5 text-[#466b82] text-[11px] leading-relaxed">
                      {m.description}
                    </td>
                  </tr>
                );
              })}
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#628097]">
                    <TrendingUp className="w-8 h-8 text-[#087f6d] mx-auto mb-2 opacity-50" />
                    <p className="font-bold text-sm text-[#092a32]">
                      {search ? 'No matching career milestones' : 'No career milestones yet'}
                    </p>
                    <p className="text-xs mt-1">
                      {search ? 'Try another search keyword.' : 'Record promotions, step increments, and grade promotions.'}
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
            Showing {startItem}–{endItem} of {totalItems} milestones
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

      {/* Record Milestone Modal */}
      {modalOpen && (
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Record Promotion / Step Increment"
          subtitle="Save a career milestone with its effective date"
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
                className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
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
                  Milestone Type <span className="text-[#b65265]">*</span>
                </label>
                <select
                  value={formData.milestoneType}
                  onChange={(e) => setFormData({ ...formData, milestoneType: e.target.value })}
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                >
                  {MILESTONE_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#092a32] mb-1">
                  Effective Date <span className="text-[#b65265]">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={formData.effectiveDate}
                  onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <dl>
                <dt className="text-xs font-semibold text-[#092a32] mb-1">
                  Previous Grade
                </dt>
                <dd className="flex min-h-10 items-center rounded-lg border border-[#d6e4e8] bg-[#f6f9fb] px-3 py-2 text-xs text-[#466b82]">
                  {selectedEmployee?.grade || '—'}
                </dd>
              </dl>

              <div>
                <label htmlFor="career-new-grade" className="block text-xs font-semibold text-[#092a32] mb-1">
                  New Grade <span className="text-[#b65265]">*</span>
                </label>
                <select
                  id="career-new-grade"
                  required
                  disabled={!grades.length}
                  value={selectedGrade?.name ?? ''}
                  onChange={(e) => setFormData({ ...formData, newGrade: e.target.value })}
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                >
                  <option value="" disabled>{grades.length ? 'Choose a grade…' : emptyGradeLabels[gradeStatus]}</option>
                  {grades.map((grade) => (
                    <option key={grade.id} value={grade.name}>{grade.name}</option>
                  ))}
                </select>
                {!grades.length && gradeStatus === 'ready' && (
                  <button
                    type="button"
                    onClick={() => onNavigate('/grades')}
                    className="mt-1.5 text-xs font-semibold text-[#087f6d] hover:underline"
                  >
                    Open Job Grades
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#092a32] mb-1">
                Description / Board Resolution <span className="text-[#b65265]">*</span>
              </label>
              <textarea
                rows="3"
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Reference promotion letter or committee minute number…"
                className="w-full p-2.5 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
              />
            </div>

            <ModalActions>
              <Button variant="secondary" size="sm" type="button" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit" disabled={saving || !grades.length}>
                Save Milestone
              </Button>
            </ModalActions>
          </form>
        </Modal>
      )}

      {/* Confirmation Modal */}
      {cancellingItem && (
        <ConfirmationModal
          isOpen={!!cancellingItem}
          title="Cancel Scheduled Career Change?"
          message={`Are you sure you want to cancel the scheduled promotion for ${cancellingItem.employeeName}?`}
          confirmText="Cancel Promotion"
          cancelText="Keep"
          onConfirm={handleCancelScheduled}
          onClose={() => { if (!saving) setCancellingItem(null); }}
          loading={saving}
        />
      )}
    </PageContainer>
  );
};

export default CareerTracking;
