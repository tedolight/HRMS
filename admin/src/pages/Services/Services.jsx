import React, { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { PageContainer, PageItem } from '../../components/common/PageTransition';
import {
  Globe,
  Plus,
  Trash2,
  Search,
  GraduationCap,
  CheckCircle,
  Download,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit2,
} from 'lucide-react';
import Card from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import Modal, { ModalActions } from '../../components/common/Modal';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import useAdminStore from '../../store';

const SERVICE_TYPES = [
  { value: 'TRAINING', label: 'Training Program', badge: 'bg-[#e0ecfc] text-[#245389]' },
  { value: 'ADVISORY', label: 'Technical Advisory', badge: 'bg-[#e0f5ed] text-[#076755]' },
  { value: 'INFRASTRUCTURE', label: 'Digital Infrastructure', badge: 'bg-[#f0e8fb] text-[#6d45a3]' },
  { value: 'SUPPORT', label: 'Citizen E-Services Support', badge: 'bg-[#fff5bf] text-[#8d5700]' },
];

export const Services = () => {
  const storeServices = useAdminStore((state) => state.services) || [];
  const addService = useAdminStore((state) => state.addService);
  const deleteService = useAdminStore((state) => state.deleteService);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [formData, setFormData] = useState({
    name: '',
    type: 'TRAINING',
    audience: 'Public & Civil Servants',
    status: 'Published',
    description: '',
  });

  // Default mock services if store is empty
  const defaultServices = useMemo(() => {
    if (storeServices.length > 0) return storeServices;
    return [
      {
        id: 'SRV-01',
        name: 'Government Cloud Infrastructure Hosting & VM Provisioning',
        type: 'INFRASTRUCTURE',
        audience: 'Regional Public Agencies',
        status: 'Published',
        description: 'Secure shared virtualization infrastructure and high-availability database hosting.',
      },
      {
        id: 'SRV-02',
        name: 'Public Sector Cybersecurity Awareness & Audit Training',
        type: 'TRAINING',
        audience: 'Zonal Civil Personnel',
        status: 'Published',
        description: 'Comprehensive 4-week certificate program on threat mitigation and data security.',
      },
      {
        id: 'SRV-03',
        name: 'E-Government Digital Services Integration Consultancy',
        type: 'ADVISORY',
        audience: 'Municipal IT Divisions',
        status: 'Published',
        description: 'Technical guidance for migrating municipal citizen workflows into digital portals.',
      },
      {
        id: 'SRV-04',
        name: 'Open Data & Statistical Repository Public API Service',
        type: 'SUPPORT',
        audience: 'Research & General Public',
        status: 'Draft',
        description: 'Public API documentation and datasets covering regional development indicators.',
      },
    ];
  }, [storeServices]);

  const trainingCount = defaultServices.filter((s) => s.type === 'TRAINING').length;
  const publishedCount = defaultServices.filter((s) => s.status === 'Published').length;

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return defaultServices.filter((s) => {
      const matchesSearch =
        !q ||
        s.name?.toLowerCase().includes(q) ||
        s.id?.toLowerCase().includes(q) ||
        s.description?.toLowerCase().includes(q);
      const matchesType = !typeFilter || s.type === typeFilter;
      const matchesStatus = !statusFilter || s.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [defaultServices, search, typeFilter, statusFilter]);

  // Pagination
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const visibleRows = filtered.slice((activePage - 1) * pageSize, activePage * pageSize);
  const startItem = totalItems ? (activePage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(activePage * pageSize, totalItems);

  const handleSave = (e) => {
    e.preventDefault();
    const newService = {
      ...formData,
      id: editingItem ? editingItem.id : `SRV-${Date.now().toString().slice(-4)}`,
    };
    if (editingItem && deleteService) {
      deleteService(editingItem.id);
    }
    if (addService) {
      addService(newService);
    }
    toast.success(`${editingItem ? 'Updated' : 'Published'} service "${formData.name}"`);
    setModalOpen(false);
    setEditingItem(null);
    setFormData({
      name: '',
      type: 'TRAINING',
      audience: 'Public & Civil Servants',
      status: 'Published',
      description: '',
    });
  };

  const handleConfirmDelete = () => {
    if (removing && deleteService) {
      const name = removing.name;
      deleteService(removing.id);
      toast.success(`Removed service "${name}"`);
    }
    setRemoving(null);
  };

  const handleExportCatalog = () => {
    const published = defaultServices.filter((s) => s.status === 'Published');
    const catalog = {
      version: '1.0',
      agency: 'Hadiya Science & IT Department',
      generatedDate: new Date().toISOString(),
      services: published,
    };
    const blob = new Blob([JSON.stringify(catalog, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'public-services-catalog.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PageContainer className="space-y-6 pb-12 min-w-0">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-full bg-[#d8f8ee] text-[#05695c] flex items-center justify-center shrink-0">
            <Globe className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#092a32] tracking-tight">
              Public Services &amp; Training
            </h1>
            <p className="text-xs text-[#628097] mt-0.5">
              Manage the services and training opportunities offered to the public and civil servants.
            </p>
          </div>
        </div>

        <div>
          <Button
            variant="primary"
            onClick={() => {
              setEditingItem(null);
              setModalOpen(true);
            }}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Service</span>
          </Button>
        </div>
      </div>

      {/* 3 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 flex flex-col justify-between min-h-[110px]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium text-[#5c768a]">All Offerings</span>
            <span className="w-8 h-8 rounded-full bg-[#dcfce7] text-[#15803d] flex items-center justify-center">
              <Globe className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-[#092a32] tracking-tight">{defaultServices.length}</p>
            <p className="text-[10px] text-[#628097] mt-1">Services and training</p>
          </div>
        </Card>

        <Card className="p-4 flex flex-col justify-between min-h-[110px]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium text-[#5c768a]">Training Programs</span>
            <span className="w-8 h-8 rounded-full bg-[#e0f2fe] text-[#0369a1] flex items-center justify-center">
              <GraduationCap className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-[#092a32] tracking-tight">{trainingCount}</p>
            <p className="text-[10px] text-[#628097] mt-1">Courses and workshops</p>
          </div>
        </Card>

        <Card className="p-4 flex flex-col justify-between min-h-[110px]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium text-[#5c768a]">Published Catalog</span>
            <span className="w-8 h-8 rounded-full bg-[#dcfce7] text-[#15803d] flex items-center justify-center">
              <CheckCircle className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-[#092a32] tracking-tight">{publishedCount}</p>
            <p className="text-[10px] text-[#628097] mt-1">Included in the public portal</p>
          </div>
        </Card>
      </div>

      {/* Main Table Card */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#092a32] flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#087f6d]" />
              <span>Services Catalog</span>
            </h2>
            <p className="text-xs text-[#628097] mt-0.5">
              Citizen-facing digital offerings and zonal capability training programs.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Button
              variant="secondary"
              onClick={handleExportCatalog}
              className="text-xs flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Catalog</span>
            </Button>
            <span className="text-xs text-[#628097] font-medium">
              {filtered.length} of {defaultServices.length} offerings
            </span>
          </div>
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
              placeholder="Search service title or description…"
              className="w-full h-10 pl-9 pr-3 text-xs border border-[#d6e4e8] rounded-lg text-[#092a32] placeholder-[#628097] bg-white focus:outline-none focus:border-[#087f6d]"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          >
            <option value="">All Offering Types</option>
            {SERVICE_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          >
            <option value="">All Statuses</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>

          {!!(search || typeFilter || statusFilter) && (
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setTypeFilter('');
                setStatusFilter('');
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
                <th className="py-3 px-3.5 w-[34%]">SERVICE TITLE</th>
                <th className="py-3 px-3.5 w-[16%]">TYPE</th>
                <th className="py-3 px-3.5 w-[16%]">TARGET AUDIENCE</th>
                <th className="py-3 px-3.5 w-[10%]">STATUS</th>
                <th className="py-3 px-3.5 w-[16%]">DESCRIPTION</th>
                <th className="py-3 px-3.5 text-right w-[8%]">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3f6]">
              {visibleRows.map((s) => {
                const typeObj = SERVICE_TYPES.find((t) => t.value === s.type);
                const badgeColor = typeObj ? typeObj.badge : 'bg-[#e0f5ed] text-[#076755]';

                return (
                  <tr key={s.id} className="hover:bg-[#f9fcfb] transition-colors">
                    <td className="py-3.5 px-3.5">
                      <strong className="block text-xs font-bold text-[#092a32]">
                        {s.name}
                      </strong>
                      <span className="font-mono text-[10px] text-[#547082] block mt-0.5">
                        #{s.id}
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold ${badgeColor}`}>
                        {typeObj ? typeObj.label : s.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5 text-[#466b82] text-xs">
                      {s.audience}
                    </td>
                    <td className="py-3.5 px-3.5">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          s.status === 'Published'
                            ? 'bg-[#e0f7ec] text-[#08704c]'
                            : 'bg-[#edf2f5] text-[#536978]'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5 text-[#466b82] text-[11px] leading-relaxed">
                      {s.description}
                    </td>
                    <td className="py-3.5 px-3.5 text-right space-x-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(s);
                          setFormData({
                            name: s.name,
                            type: s.type,
                            audience: s.audience,
                            status: s.status,
                            description: s.description,
                          });
                          setModalOpen(true);
                        }}
                        className="p-1.5 text-[#628097] hover:text-[#087f6d] hover:bg-[#e0f5ef] rounded transition-colors inline-block"
                        title="Edit service"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setRemoving(s)}
                        className="p-1.5 text-[#628097] hover:text-[#b4213e] hover:bg-[#ffe3e8] rounded transition-colors inline-block"
                        title="Delete service"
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
                    <Globe className="w-8 h-8 text-[#087f6d] mx-auto mb-2 opacity-50" />
                    <p className="font-bold text-sm text-[#092a32]">
                      {search || typeFilter || statusFilter
                        ? 'No matching services'
                        : 'No public services configured'}
                    </p>
                    <p className="text-xs mt-1">
                      {search || typeFilter || statusFilter
                        ? 'Try modifying your search or filter options.'
                        : 'Add services or training opportunities to display on the portal.'}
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
            Showing {startItem}–{endItem} of {totalItems} offerings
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

      {/* Add / Edit Service Modal */}
      {modalOpen && (
        <Modal
          isOpen={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setEditingItem(null);
          }}
          title={editingItem ? 'Edit Service Offering' : 'Add New Service Offering'}
          subtitle="Configure citizen services and professional capacity building training"
          maxWidth="max-w-md"
        >
          <form onSubmit={handleSave} className="space-y-4 py-2 text-xs">
            <div>
              <label className="block text-xs font-semibold text-[#092a32] mb-1">
                Service / Program Title <span className="text-[#b65265]">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Cybersecurity Awareness Workshop"
                className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#092a32] mb-1">
                  Offering Type <span className="text-[#b65265]">*</span>
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                >
                  {SERVICE_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#092a32] mb-1">
                  Catalog Status <span className="text-[#b65265]">*</span>
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                >
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#092a32] mb-1">
                Target Audience <span className="text-[#b65265]">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.audience}
                onChange={(e) => setFormData({ ...formData, audience: e.target.value })}
                placeholder="e.g. Zonal Public Personnel"
                className="w-full h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#092a32] mb-1">
                Service Description &amp; Specifications <span className="text-[#b65265]">*</span>
              </label>
              <textarea
                rows="3"
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Outline program modules or service deliverables…"
                className="w-full p-2.5 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
              />
            </div>

            <ModalActions>
              <Button
                variant="secondary"
                size="sm"
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setEditingItem(null);
                }}
              >
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit">
                {editingItem ? 'Save Changes' : 'Add Service'}
              </Button>
            </ModalActions>
          </form>
        </Modal>
      )}

      {/* Confirmation Modal */}
      {removing && (
        <ConfirmationModal
          isOpen={!!removing}
          title="Delete Service Offering?"
          message={`Are you sure you want to remove "${removing.name}" from the catalog?`}
          confirmText="Delete Service"
          cancelText="Cancel"
          onConfirm={handleConfirmDelete}
          onCancel={() => setRemoving(null)}
        />
      )}
    </PageContainer>
  );
};

export default Services;
