import React, { useState, useMemo, useRef } from 'react';
import { PageContainer, PageItem } from '../../components/common/PageTransition';
import { toast } from 'sonner';
import {
  Folder,
  Plus,
  Trash2,
  Search,
  Download,
  FileText,
  ChevronLeft,
  ChevronRight,
  Globe,
  Upload,
} from 'lucide-react';
import Card from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import Modal, { ModalActions } from '../../components/common/Modal';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import useAdminStore from '../../store';

const AUDIENCE_FILTERS = [
  { value: 'Public & Staff', label: 'Public & Staff', badge: 'bg-[#e0f5ed] text-[#076755]' },
  { value: 'Internal Employees', label: 'Internal Employees', badge: 'bg-[#e0ecfc] text-[#245389]' },
  { value: 'Department Heads', label: 'Department Heads Only', badge: 'bg-[#f0e8fb] text-[#6d45a3]' },
];

export const Documents = () => {
  const storeDocuments = useAdminStore((state) => state.documents) || [];
  const addDocument = useAdminStore((state) => state.addDocument);
  const deleteDocument = useAdminStore((state) => state.deleteDocument);

  const [search, setSearch] = useState('');
  const [audienceFilter, setAudienceFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [formData, setFormData] = useState({
    title: '',
    category: 'Directives',
    audience: 'Public & Staff',
    fileType: 'PDF',
    fileSize: '1.8 MB',
    fileName: '',
    fileDataUrl: '',
    date: '2026-11-20',
    description: '',
  });
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = (file) => {
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      toast.error('File must be 25 MB or smaller.');
      return;
    }
    const ext = (file.name.split('.').pop() || 'FILE').toUpperCase();
    const sizeLabel =
      file.size >= 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;

    const reader = new FileReader();
    reader.onload = () => {
      setFormData((prev) => ({
        ...prev,
        title: prev.title || file.name.replace(/\.[^/.]+$/, ''),
        fileType: ext,
        fileSize: sizeLabel,
        fileName: file.name,
        fileDataUrl: typeof reader.result === 'string' ? reader.result : '',
      }));
      toast.success(`Attached ${file.name} (${sizeLabel})`);
    };
    reader.onerror = () => {
      toast.error('Failed to read the selected file.');
    };
    reader.readAsDataURL(file);
  };

  // Default mock documents if store is empty
  const defaultDocuments = useMemo(() => {
    if (storeDocuments.length > 0) return storeDocuments;
    return [
      {
        id: 'DOC-01',
        title: 'Hadiya Regional Civil Service Commission Regulations & Code',
        category: 'Statutory Directives',
        audience: 'Public & Staff',
        fileType: 'PDF',
        fileSize: '2.4 MB',
        date: '2026-11-12',
        description: 'Comprehensive civil personnel governance and regional administrative directives.',
      },
      {
        id: 'DOC-02',
        title: 'Information Security & Data Protection Policy v3.2',
        category: 'IT Standards',
        audience: 'Internal Employees',
        fileType: 'PDF',
        fileSize: '1.2 MB',
        date: '2026-10-25',
        description: 'Mandatory network access and workstation data security compliance guidelines.',
      },
      {
        id: 'DOC-03',
        title: 'Departmental Procurement & Budgeting Manual',
        category: 'Finance Guidelines',
        audience: 'Department Heads',
        fileType: 'PDF',
        fileSize: '3.1 MB',
        date: '2026-09-18',
        description: 'Operating framework for hardware procurement, vendor bidding, and asset lifecycle tracking.',
      },
    ];
  }, [storeDocuments]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return defaultDocuments.filter((d) => {
      const matchesSearch =
        !q ||
        d.title?.toLowerCase().includes(q) ||
        d.category?.toLowerCase().includes(q) ||
        d.id?.toLowerCase().includes(q);
      const matchesAudience = !audienceFilter || d.audience === audienceFilter;
      return matchesSearch && matchesAudience;
    });
  }, [defaultDocuments, search, audienceFilter]);

  // Pagination
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const visibleRows = filtered.slice((activePage - 1) * pageSize, activePage * pageSize);
  const startItem = totalItems ? (activePage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(activePage * pageSize, totalItems);

  const handleSave = (e) => {
    e.preventDefault();
    const newDoc = {
      ...formData,
      name: formData.title,
      type: formData.fileType,
      size: formData.fileSize,
      id: `DOC-${Date.now().toString().slice(-4)}`,
    };
    if (addDocument) {
      addDocument(newDoc);
    }
    toast.success(`Document "${newDoc.title}" published.`);
    setModalOpen(false);
    setFormData({
      title: '',
      category: 'Directives',
      audience: 'Public & Staff',
      fileType: 'PDF',
      fileSize: '1.8 MB',
      fileName: '',
      fileDataUrl: '',
      date: '2026-11-20',
      description: '',
    });
  };

  const handleConfirmDelete = () => {
    if (removing && deleteDocument) {
      deleteDocument(removing.id);
      toast.success(`Document "${removing.title}" removed.`);
    }
    setRemoving(null);
  };

  const handleDownload = (doc) => {
    const data = JSON.stringify(doc, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.title || 'document'}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PageContainer className="space-y-6 pb-12 min-w-0">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-full bg-[#e3efff] text-[#245a91] flex items-center justify-center shrink-0">
            <Folder className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#092a32] tracking-tight">
              Institutional Documents &amp; Directives
            </h1>
            <p className="text-xs text-[#628097] mt-0.5">
              Manage guidelines, policies, and regulations for the public and employees.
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
            <span>Publish New Document</span>
          </Button>
        </div>
      </div>

      {/* Main Table Card */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#092a32] flex items-center gap-2">
              <Folder className="w-4 h-4 text-[#245a91]" />
              <span>Published Documents</span>
            </h2>
            <p className="text-xs text-[#628097] mt-0.5">
              Official manuals, legal statutory notices, and compliance frameworks.
            </p>
          </div>
          <span className="text-xs text-[#628097] font-medium">
            {filtered.length} of {defaultDocuments.length} documents
          </span>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 mb-4 text-xs">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#658da0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search documents by title or category…"
              className="w-full h-10 pl-9 pr-3 text-xs border border-[#d6e4e8] rounded-lg text-[#092a32] placeholder-[#628097] bg-white focus:outline-none focus:border-[#087f6d]"
            />
          </div>

          <select
            value={audienceFilter}
            onChange={(e) => {
              setAudienceFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          >
            <option value="">All Audiences</option>
            {AUDIENCE_FILTERS.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </select>

          {!!(search || audienceFilter) && (
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setAudienceFilter('');
                setCurrentPage(1);
              }}
              className="text-xs h-10"
            >
              Clear filters
            </Button>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto border border-[#edf3f6] rounded-lg">
          <table className="w-full text-left text-xs border-collapse min-w-[850px]">
            <thead>
              <tr className="bg-[#f6f9fb] text-[#5c768a] text-[9.5px] uppercase tracking-wider font-bold border-b border-[#e6eff2]">
                <th className="py-3 px-3.5 w-[36%]">DOCUMENT TITLE</th>
                <th className="py-3 px-3.5 w-[16%]">CATEGORY</th>
                <th className="py-3 px-3.5 w-[16%]">AUDIENCE</th>
                <th className="py-3 px-3.5 w-[12%]">FILE TYPE / SIZE</th>
                <th className="py-3 px-3.5 w-[12%]">PUBLISHED</th>
                <th className="py-3 px-3.5 text-right w-[8%]">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3f6]">
              {visibleRows.map((doc) => {
                const audObj = AUDIENCE_FILTERS.find((a) => a.value === doc.audience);
                const badgeColor = audObj ? audObj.badge : 'bg-[#e0f5ed] text-[#076755]';

                return (
                  <tr key={doc.id} className="hover:bg-[#f9fcfb] transition-colors">
                    <td className="py-3.5 px-3.5">
                      <strong className="block text-xs font-bold text-[#092a32]">
                        {doc.title}
                      </strong>
                      <span className="font-mono text-[10px] text-[#547082] block mt-0.5">
                        #{doc.id}
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5 text-[#466b82] text-xs font-medium">
                      {doc.category}
                    </td>
                    <td className="py-3.5 px-3.5">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold ${badgeColor}`}>
                        {doc.audience}
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5 text-xs text-[#092a32] font-semibold">
                      {doc.fileType} · <span className="text-[#628097] font-normal">{doc.fileSize}</span>
                    </td>
                    <td className="py-3.5 px-3.5 text-[#628097] text-xs whitespace-nowrap">
                      {doc.date}
                    </td>
                    <td className="py-3.5 px-3.5 text-right space-x-1.5">
                      <button
                        type="button"
                        onClick={() => handleDownload(doc)}
                        className="p-1.5 text-[#087f6d] hover:bg-[#e0f5ef] rounded transition-colors inline-block"
                        title="Download document"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setRemoving(doc)}
                        className="p-1.5 text-[#628097] hover:text-[#b4213e] hover:bg-[#ffe3e8] rounded transition-colors inline-block"
                        title="Delete document"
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
                    <Folder className="w-8 h-8 text-[#245a91] mx-auto mb-2 opacity-50" />
                    <p className="font-bold text-sm text-[#092a32]">
                      {search || audienceFilter ? 'No matching documents' : 'No documents published yet'}
                    </p>
                    <p className="text-xs mt-1">
                      {search || audienceFilter
                        ? 'Try another search term or audience filter.'
                        : 'Upload policy directives, manuals, and statutory civil guidelines.'}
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
            Showing {startItem}–{endItem} of {totalItems} documents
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

      {/* Publish Document Modal */}
      {modalOpen && (
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Publish Institutional Document"
          subtitle="Upload official directives, regulations, and operational guidelines"
          maxWidth="max-w-md"
        >
          <form onSubmit={handleSave} className="space-y-4 py-2 text-xs">
            <div>
              <label className="block text-xs font-semibold text-[#092a32] mb-1">
                Document Title <span className="text-[#b65265]">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Civil Service Commission Leave Directive"
                className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#092a32] mb-1">
                  Category <span className="text-[#b65265]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="e.g. Directives"
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#092a32] mb-1">
                  Target Audience <span className="text-[#b65265]">*</span>
                </label>
                <select
                  value={formData.audience}
                  onChange={(e) => setFormData({ ...formData, audience: e.target.value })}
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                >
                  {AUDIENCE_FILTERS.map((a) => (
                    <option key={a.value} value={a.value}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.csv,.png,.jpg,.jpeg"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
                e.target.value = '';
              }}
              className="hidden"
            />
            {formData.fileName ? (
              <div className="p-3.5 border border-[#a8dfd0] rounded-lg bg-[#e8f8f4] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-5 h-5 text-[#087f6d] shrink-0" />
                  <div className="min-w-0">
                    <p className="font-semibold text-xs text-[#092a32] truncate">{formData.fileName}</p>
                    <p className="text-[10px] text-[#076c5b]">
                      {formData.fileType} · {formData.fileSize} · Ready to publish
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      fileName: '',
                      fileDataUrl: '',
                    }))
                  }
                  className="px-2.5 py-1 rounded text-[11px] font-semibold text-[#b42344] hover:bg-[#ffe8ee] transition-colors cursor-pointer shrink-0"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleFileSelect(file);
                }}
                className={`p-4 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-[#087f6d] bg-[#e8f8f4]'
                    : 'border-[#d6e4e8] bg-[#f8fafc] hover:border-[#087f6d] hover:bg-[#f0faf6]'
                }`}
              >
                <Upload className="w-6 h-6 text-[#087f6d] mx-auto mb-1.5" />
                <p className="font-semibold text-xs text-[#092a32]">
                  <span className="text-[#087f6d] underline">Choose file</span> or drag &amp; drop
                </p>
                <p className="text-[10px] text-[#628097] mt-0.5">
                  PDF, DOCX, XLSX, TXT, Images up to 25 MB
                </p>
              </div>
            )}

            <ModalActions>
              <Button variant="secondary" size="sm" type="button" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit">
                Publish Document
              </Button>
            </ModalActions>
          </form>
        </Modal>
      )}

      {/* Confirmation Modal */}
      {removing && (
        <ConfirmationModal
          isOpen={!!removing}
          title="Delete Institutional Document?"
          message={`Are you sure you want to remove the document "${removing.title}"?`}
          confirmText="Delete Document"
          cancelText="Cancel"
          onConfirm={handleConfirmDelete}
          onCancel={() => setRemoving(null)}
        />
      )}
    </PageContainer>
  );
};

export default Documents;
