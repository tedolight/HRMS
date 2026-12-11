import React, { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { PageContainer, PageItem } from '../../components/common/PageTransition';
import { Award, Plus, Trash2, Search, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import Card from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import Modal, { ModalActions } from '../../components/common/Modal';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import useAdminStore from '../../store';

const REWARD_CATEGORIES = [
  { value: 'Excellence', label: 'Institutional Excellence', color: 'bg-[#e0f5ed] text-[#076755]' },
  { value: 'Innovation', label: 'Technical Innovation', color: 'bg-[#e0ecfc] text-[#245389]' },
  { value: 'Long Service', label: 'Long Service & Dedication', color: 'bg-[#f0e8fb] text-[#6d45a3]' },
  { value: 'Punctuality', label: 'Punctuality & Reliability', color: 'bg-[#fff5bf] text-[#8d5700]' },
];

export const RewardsAndRecognitions = () => {
  const storeRewards = useAdminStore((state) => state.rewards) || [];
  const employees = useAdminStore((state) => state.employees) || [];
  const addReward = useAdminStore((state) => state.addReward);
  const deleteReward = useAdminStore((state) => state.deleteReward);

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [formData, setFormData] = useState({
    employeeId: '',
    title: '',
    category: 'Excellence',
    date: '2026-11-20',
    description: '',
  });

  // Default rewards mock if store is empty
  const defaultRewards = useMemo(() => {
    if (storeRewards.length > 0) return storeRewards;
    return [
      {
        id: 'REW-101',
        employeeId: 'HD-IT-001',
        employeeName: 'Sisay Kebede',
        department: 'Hadiya Science Information Technology',
        title: 'Outstanding Cloud Migration Leadership',
        category: 'Excellence',
        date: '2026-11-15',
        description: 'Successfully transitioned internal servers to unified regional cloud infrastructure with zero downtime.',
      },
      {
        id: 'REW-102',
        employeeId: '5601',
        employeeName: 'Tesfaye Alemayew',
        department: 'Software Engineering',
        title: 'Portal Security Architecture Award',
        category: 'Innovation',
        date: '2026-10-28',
        description: 'Designed hardened multi-factor authentication modules and role-based access governance.',
      },
      {
        id: 'REW-103',
        employeeId: 'Epy123',
        employeeName: 'Besufekad Ermias',
        department: 'Database & Cloud Administration',
        title: 'Annual Punctuality & System Uptime',
        category: 'Punctuality',
        date: '2026-09-12',
        description: 'Maintained 99.98% database cluster uptime throughout the fiscal Ethiopian operating year.',
      },
    ];
  }, [storeRewards]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return defaultRewards.filter((r) => {
      return (
        !q ||
        r.employeeName?.toLowerCase().includes(q) ||
        r.employeeId?.toLowerCase().includes(q) ||
        r.title?.toLowerCase().includes(q) ||
        r.department?.toLowerCase().includes(q) ||
        r.category?.toLowerCase().includes(q)
      );
    });
  }, [defaultRewards, search]);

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
      id: `REW-${Date.now().toString().slice(-4)}`,
      employeeName: emp ? (emp.name || `${emp.firstName} ${emp.lastName}`) : 'Staff Member',
      department: emp ? (emp.department || 'IT Services') : 'IT Services',
    };
    if (addReward) {
      addReward(newRecord);
      toast.success(`Awarded "${formData.title}" to ${newRecord.employeeName}`);
    }
    setModalOpen(false);
    setFormData({
      employeeId: '',
      title: '',
      category: 'Excellence',
      date: '2026-11-20',
      description: '',
    });
  };

  const handleConfirmDelete = () => {
    if (removing && deleteReward) {
      const title = removing.title;
      deleteReward(removing.id);
      toast.success(`Removed reward "${title}"`);
    }
    setRemoving(null);
  };

  return (
    <PageContainer className="space-y-6 pb-12 min-w-0">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-full bg-[#fff3d3] text-[#ad7615] flex items-center justify-center shrink-0">
            <Award className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#092a32] tracking-tight">
              Rewards &amp; Recognitions
            </h1>
            <p className="text-xs text-[#628097] mt-0.5">
              Institutional honors (Excellence, Innovation, Long Service, Punctuality) for outstanding IT staff.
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
            <span>Grant Staff Recognition</span>
          </Button>
        </div>
      </div>

      {/* Main Table Card */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#092a32] flex items-center gap-2">
              <Award className="w-4 h-4 text-[#ad7615]" />
              <span>Staff Recognitions</span>
            </h2>
            <p className="text-xs text-[#628097] mt-0.5">
              Official commendations and awards presented by HR Management.
            </p>
          </div>
          <span className="text-xs text-[#628097] font-medium">
            {filtered.length} recognition{filtered.length === 1 ? '' : 's'} granted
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
              placeholder="Search by employee, title, or department…"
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
                <th className="py-3 px-3.5 w-[20%]">DEPARTMENT</th>
                <th className="py-3 px-3.5 w-[20%]">AWARD TITLE</th>
                <th className="py-3 px-3.5 w-[14%]">CATEGORY</th>
                <th className="py-3 px-3.5 w-[12%]">AWARD DATE</th>
                <th className="py-3 px-3.5 w-[16%]">DESCRIPTION</th>
                <th className="py-3 px-3.5 text-center w-[60px]">DELETE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3f6]">
              {visibleRows.map((r) => {
                const catObj = REWARD_CATEGORIES.find((c) => c.value === r.category);
                const badgeColor = catObj ? catObj.color : 'bg-[#e0f5ed] text-[#076755]';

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
                    <td className="py-3.5 px-3.5 font-semibold text-[#092a32] text-xs">
                      {r.title}
                    </td>
                    <td className="py-3.5 px-3.5">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold ${badgeColor}`}>
                        {r.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5 text-[#628097] text-xs whitespace-nowrap">
                      {r.date}
                    </td>
                    <td className="py-3.5 px-3.5 text-[#466b82] text-[11px] leading-relaxed">
                      {r.description}
                    </td>
                    <td className="py-3.5 px-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => setRemoving(r)}
                        className="p-1.5 text-[#628097] hover:text-[#b4213e] hover:bg-[#ffe3e8] rounded transition-colors inline-block"
                        title="Delete recognition"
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
                    <Award className="w-8 h-8 text-[#ad7615] mx-auto mb-2 opacity-50" />
                    <p className="font-bold text-sm text-[#092a32]">
                      {search ? 'No matching recognitions' : 'No staff recognitions granted yet'}
                    </p>
                    <p className="text-xs mt-1">
                      {search ? 'Try another search keyword.' : 'Grant honors to commend outstanding staff performance.'}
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

      {/* Grant Recognition Modal */}
      {modalOpen && (
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Grant Staff Recognition"
          subtitle="Award institutional commendation for distinguished civil service"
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

            <div>
              <label className="block text-xs font-semibold text-[#092a32] mb-1">
                Award Title <span className="text-[#b65265]">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Outstanding Cloud Leadership"
                className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#092a32] mb-1">
                  Award Category <span className="text-[#b65265]">*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                >
                  {REWARD_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#092a32] mb-1">
                  Award Date <span className="text-[#b65265]">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#092a32] mb-1">
                Commendation Details / Description <span className="text-[#b65265]">*</span>
              </label>
              <textarea
                rows="3"
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Detail the specific project or contribution being commended…"
                className="w-full p-2.5 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
              />
            </div>

            <ModalActions>
              <Button variant="secondary" size="sm" type="button" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit">
                Grant Honor
              </Button>
            </ModalActions>
          </form>
        </Modal>
      )}

      {/* Confirmation Modal */}
      {removing && (
        <ConfirmationModal
          isOpen={!!removing}
          title="Delete Staff Recognition?"
          message={`Are you sure you want to delete the honor "${removing.title}" for ${removing.employeeName}?`}
          confirmText="Delete Record"
          cancelText="Cancel"
          onConfirm={handleConfirmDelete}
          onCancel={() => setRemoving(null)}
        />
      )}
    </PageContainer>
  );
};

export default RewardsAndRecognitions;
