import React, { useState, useMemo } from 'react';
import {
  Megaphone,
  Plus,
  Trash2,
  Search,
  ChevronLeft,
  ChevronRight,
  Globe,
  Users,
} from 'lucide-react';
import Card from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import Modal, { ModalActions } from '../../components/common/Modal';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import useAdminStore from '../../store';
import { PageContainer, PageItem } from '../../components/common/PageTransition';
import { toast } from 'sonner';

const AUDIENCES = [
  { value: 'All Staff', label: 'All Staff & Public', badge: 'bg-[#e0f5ed] text-[#076755]' },
  { value: 'Internal Employees', label: 'Internal Employees', badge: 'bg-[#e0ecfc] text-[#245389]' },
  { value: 'Department Heads', label: 'Department Heads Only', badge: 'bg-[#f0e8fb] text-[#6d45a3]' },
];

export const Announcements = () => {
  const storeAnnouncements = useAdminStore((state) => state.announcements) || [];
  const addAnnouncement = useAdminStore((state) => state.addAnnouncement);
  const deleteAnnouncement = useAdminStore((state) => state.deleteAnnouncement);

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [formData, setFormData] = useState({
    title: '',
    category: 'General',
    author: 'HR Management',
    audience: 'All Staff',
    date: '2026-11-20',
    message: '',
  });

  // Default mock notices if store is empty
  const defaultAnnouncements = useMemo(() => {
    if (storeAnnouncements.length > 0) return storeAnnouncements;
    return [
      {
        id: 'ANN-01',
        title: 'Upcoming National Holiday Schedule - Ethiopian Calendar',
        audience: 'All Staff',
        author: 'HR Executive Office',
        date: '2026-11-18',
        message: 'Official office closure announcement for public civil servants during the upcoming regional anniversary week.',
      },
      {
        id: 'ANN-02',
        title: 'Mandatory Cybersecurity Compliance Refresher Workshop',
        audience: 'Internal Employees',
        author: 'Quality Assurance Division',
        date: '2026-11-14',
        message: 'All technical staff are requested to attend the online compliance briefing on institutional data governance.',
      },
      {
        id: 'ANN-03',
        title: 'Quarterly Departmental Budget Planning & Asset Audits',
        audience: 'Department Heads',
        author: 'Finance & Administration',
        date: '2026-11-05',
        message: 'HODs must submit quarterly asset allocation requests and personnel recruitment targets by Friday.',
      },
    ];
  }, [storeAnnouncements]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return defaultAnnouncements.filter((a) => {
      return (
        !q ||
        a.title?.toLowerCase().includes(q) ||
        a.message?.toLowerCase().includes(q) ||
        a.audience?.toLowerCase().includes(q) ||
        a.author?.toLowerCase().includes(q)
      );
    });
  }, [defaultAnnouncements, search]);

  // Pagination
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const visibleRows = filtered.slice((activePage - 1) * pageSize, activePage * pageSize);
  const startItem = totalItems ? (activePage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(activePage * pageSize, totalItems);

  const handleSave = (e) => {
    e.preventDefault();
    const newNotice = {
      ...formData,
      id: `ANN-${Date.now().toString().slice(-4)}`,
    };
    if (addAnnouncement) {
      addAnnouncement(newNotice);
    }
    toast.success(`Announcement "${newNotice.title}" published.`);
    setModalOpen(false);
    setFormData({
      title: '',
      category: 'General',
      author: 'HR Management',
      audience: 'All Staff',
      date: '2026-11-20',
      message: '',
    });
  };

  const handleConfirmDelete = () => {
    if (removing && deleteAnnouncement) {
      deleteAnnouncement(removing.id);
      toast.success(`Announcement "${removing.title}" removed.`);
    }
    setRemoving(null);
  };

  return (
    <PageContainer className="space-y-6 pb-12 min-w-0">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-full bg-[#fff3d3] text-[#ad7615] flex items-center justify-center shrink-0">
            <Megaphone className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#092a32] tracking-tight">
              Department Announcements
            </h1>
            <p className="text-xs text-[#628097] mt-0.5">
              Manage notices for the public website and employee dashboard.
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
            <span>Post New Announcement</span>
          </Button>
        </div>
      </div>

      {/* Main Table Card */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#092a32] flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-[#ad7615]" />
              <span>Published Announcements</span>
            </h2>
            <p className="text-xs text-[#628097] mt-0.5">
              Official circulars distributed to employees or external public portal.
            </p>
          </div>
          <span className="text-xs text-[#628097] font-medium">
            {filtered.length} notice{filtered.length === 1 ? '' : 's'} published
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
              placeholder="Search announcements by title or audience…"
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
          <table className="w-full text-left text-xs border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-[#f6f9fb] text-[#5c768a] text-[9.5px] uppercase tracking-wider font-bold border-b border-[#e6eff2]">
                <th className="py-3 px-3.5 w-[28%]">TITLE</th>
                <th className="py-3 px-3.5 w-[16%]">AUDIENCE</th>
                <th className="py-3 px-3.5 w-[16%]">AUTHOR</th>
                <th className="py-3 px-3.5 w-[12%]">PUBLISHED</th>
                <th className="py-3 px-3.5 w-[22%]">MESSAGE SUMMARY</th>
                <th className="py-3 px-3.5 text-center w-[60px]">DELETE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3f6]">
              {visibleRows.map((a) => {
                const audObj = AUDIENCES.find((x) => x.value === a.audience);
                const badgeColor = audObj ? audObj.badge : 'bg-[#e0f5ed] text-[#076755]';

                return (
                  <tr key={a.id} className="hover:bg-[#f9fcfb] transition-colors">
                    <td className="py-3.5 px-3.5">
                      <strong className="block text-xs font-bold text-[#092a32]">
                        {a.title}
                      </strong>
                      <span className="font-mono text-[10px] text-[#547082] block mt-0.5">
                        #{a.id}
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold ${badgeColor}`}>
                        {a.audience}
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5 text-[#466b82] text-xs font-medium">
                      {a.author}
                    </td>
                    <td className="py-3.5 px-3.5 text-[#628097] text-xs whitespace-nowrap">
                      {a.date}
                    </td>
                    <td className="py-3.5 px-3.5 text-[#466b82] text-[11px] leading-relaxed">
                      {a.message}
                    </td>
                    <td className="py-3.5 px-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => setRemoving(a)}
                        className="p-1.5 text-[#628097] hover:text-[#b4213e] hover:bg-[#ffe3e8] rounded transition-colors inline-block"
                        title="Delete announcement"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#628097]">
                    <Megaphone className="w-8 h-8 text-[#ad7615] mx-auto mb-2 opacity-50" />
                    <p className="font-bold text-sm text-[#092a32]">
                      {search ? 'No matching announcements' : 'No announcements published yet'}
                    </p>
                    <p className="text-xs mt-1">
                      {search ? 'Try another search term.' : 'Post official announcements to inform personnel and the public.'}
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
            Showing {startItem}–{endItem} of {totalItems} announcements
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

      {/* Post Announcement Modal */}
      {modalOpen && (
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Post New Department Announcement"
          subtitle="Publish an official bulletin notice to staff dashboards and public web portal"
          maxWidth="max-w-md"
        >
          <form onSubmit={handleSave} className="space-y-4 py-2 text-xs">
            <div>
              <label className="block text-xs font-semibold text-[#092a32] mb-1">
                Announcement Title <span className="text-[#b65265]">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Schedule Update for National Holiday"
                className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#092a32] mb-1">
                  Target Audience <span className="text-[#b65265]">*</span>
                </label>
                <select
                  value={formData.audience}
                  onChange={(e) => setFormData({ ...formData, audience: e.target.value })}
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                >
                  {AUDIENCES.map((a) => (
                    <option key={a.value} value={a.value}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#092a32] mb-1">
                  Author Division <span className="text-[#b65265]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.author}
                  onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#092a32] mb-1">
                Message Content <span className="text-[#b65265]">*</span>
              </label>
              <textarea
                rows="4"
                required
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Write the full announcement body…"
                className="w-full p-2.5 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
              />
            </div>

            <ModalActions>
              <Button variant="secondary" size="sm" type="button" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit">
                Publish Notice
              </Button>
            </ModalActions>
          </form>
        </Modal>
      )}

      {/* Confirmation Modal */}
      {removing && (
        <ConfirmationModal
          isOpen={!!removing}
          title="Delete Announcement?"
          message={`Are you sure you want to remove the announcement "${removing.title}"?`}
          confirmText="Delete Notice"
          cancelText="Cancel"
          onConfirm={handleConfirmDelete}
          onCancel={() => setRemoving(null)}
        />
      )}
    </PageContainer>
  );
};

export default Announcements;
