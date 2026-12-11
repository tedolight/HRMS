import React, { useState, useMemo } from 'react';
import { toast } from 'sonner';
import {
  Building2,
  Users,
  Award,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';
import Card from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import StatCard from '../../components/common/StatCard';
import Modal, { ModalActions } from '../../components/common/Modal';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import DepartmentTable from '../../components/departments/DepartmentTable';
import DepartmentModal from '../../components/departments/DepartmentModal';
import DepartmentOverviewChart from '../../components/departments/DepartmentOverviewChart';
import DepartmentDistributionBars from '../../components/departments/DepartmentDistributionBars';
import DepartmentRecentChanges from '../../components/departments/DepartmentRecentChanges';
import useAdminStore from '../../store';
import { PageContainer, PageItem } from '../../components/common/PageTransition';

const DEPARTMENT_COLORS = [
  '#087f6d', // teal
  '#429aeb', // blue
  '#ef79b5', // pink
  '#ffb832', // amber / yellow
  '#429aeb', // light blue
  '#9872ec', // purple
];

export const DepartmentList = ({ onNavigate }) => {
  const departments = useAdminStore((state) => state.departments || []);
  const employees = useAdminStore((state) => state.employees || []);
  const departmentChanges = useAdminStore((state) => state.departmentChanges || []);
  const addDepartment = useAdminStore((state) => state.addDepartment);
  const updateDepartment = useAdminStore((state) => state.updateDepartment);
  const deleteDepartment = useAdminStore((state) => state.deleteDepartment);

  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [deptToDelete, setDeptToDelete] = useState(null);
  const [blockingDeleteDept, setBlockingDeleteDept] = useState(null);

  // Compute enriched department rows with employee counts, head object, and colors
  const rows = useMemo(() => {
    return departments.map((dept, index) => {
      const assignedEmployees = employees.filter(
        (emp) =>
          emp.department === dept.name ||
          String(emp.departmentId) === String(dept.id),
      );
      const head =
        employees.find((emp) => String(emp.id) === String(dept.headId)) || null;

      return {
        ...dept,
        color: DEPARTMENT_COLORS[index % DEPARTMENT_COLORS.length],
        count: assignedEmployees.length,
        head: head,
      };
    });
  }, [departments, employees]);

  const totalEmployees = useMemo(
    () => rows.reduce((sum, dept) => sum + dept.count, 0),
    [rows],
  );

  const largestDept = useMemo(() => {
    if (!totalEmployees || rows.length === 0) return null;
    return rows.reduce((max, dept) => (dept.count > max.count ? dept : max), rows[0]);
  }, [rows, totalEmployees]);

  const inactiveCount = useMemo(
    () => departments.filter((d) => d.status === 'Inactive').length,
    [departments],
  );

  // Filtered rows
  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return rows.filter((dept) => {
      const matchesSearch =
        !q ||
        dept.name.toLowerCase().includes(q) ||
        dept.code.toLowerCase().includes(q) ||
        (dept.head?.name && dept.head.name.toLowerCase().includes(q)) ||
        String(dept.id).includes(q);

      const matchesDept =
        !departmentFilter || String(dept.id) === String(departmentFilter);

      const matchesStatus =
        !statusFilter || (dept.status || 'Active') === statusFilter;

      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [rows, searchTerm, departmentFilter, statusFilter]);

  // Pagination
  const totalFiltered = filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const visibleRows = filteredRows.slice(
    (activePage - 1) * pageSize,
    activePage * pageSize,
  );
  const startItem = totalFiltered ? (activePage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(activePage * pageSize, totalFiltered);

  const clearFilters = () => {
    setSearchTerm('');
    setDepartmentFilter('');
    setStatusFilter('');
    setCurrentPage(1);
  };

  const handleCreateOrUpdate = (formData) => {
    if (editingDept) {
      updateDepartment(editingDept.id, formData);
      toast.success(`Updated department "${formData.name || editingDept.name}"`);
    } else {
      addDepartment(formData);
      toast.success(`Created department "${formData.name}"`);
    }
    setEditingDept(null);
    setModalOpen(false);
  };

  const handleDeleteRequest = (dept) => {
    if (dept.count > 0) {
      setBlockingDeleteDept(dept);
    } else {
      setDeptToDelete(dept);
    }
  };

  const handleDeleteConfirm = () => {
    if (deptToDelete) {
      const name = deptToDelete.name;
      deleteDepartment(deptToDelete.id);
      toast.success(`Deleted department "${name}"`);
      setDeptToDelete(null);
    }
  };

  const handleViewEmployees = (departmentName) => {
    if (onNavigate) {
      onNavigate(`/employees?search=${encodeURIComponent(departmentName)}`);
    } else {
      window.history.pushState(null, '', `/employees?search=${encodeURIComponent(departmentName)}`);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  return (
    <PageContainer className="space-y-5">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-full bg-[#d8f8ee] text-[#05695c] flex items-center justify-center shrink-0">
            <Building2 className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#092a32] tracking-tight">
              Department Management
            </h1>
            <p className="text-xs text-[#628097] mt-0.5">
              Manage organizational units, department details, and staff assignments within Hadiya Science IT Department.
            </p>
          </div>
        </div>

        <Button
          onClick={() => {
            setEditingDept(null);
            setModalOpen(true);
          }}
          className="self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Department</span>
        </Button>
      </div>

      {/* 4 Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[15px]">
        <StatCard
          label="Total Departments"
          value={departments.length}
          icon={Building2}
          tone="green"
          detail={`${departments.length - inactiveCount} active departments`}
        />
        <StatCard
          label="Total Employees"
          value={totalEmployees}
          icon={Users}
          tone="green"
          detail="Across all departments"
        />
        <StatCard
          label="Largest Department"
          value={largestDept?.name || 'Not available'}
          icon={Award}
          tone="green"
          detail={
            largestDept
              ? `${largestDept.count} employees (${((largestDept.count / (totalEmployees || 1)) * 100).toFixed(1)}%)`
              : 'No employees assigned'
          }
        />
        <StatCard
          label="Inactive Departments"
          value={inactiveCount}
          icon={Building2}
          tone={inactiveCount ? 'amber' : 'green'}
          detail={
            inactiveCount ? 'Closed to new assignments' : 'No inactive departments'
          }
        />
      </section>

      {/* Main Table Card */}
      <Card className="p-4 sm:p-5">
        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2.5 pb-4 border-b border-[#edf3f6] mb-4">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#658da0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by name, code, or head…"
              className="w-full h-[38px] pl-9 pr-3 text-xs border border-[#d6e4e8] rounded-[6px] text-[#092a32] placeholder-[#628097] bg-white focus:outline-none focus:border-[#087f6d]"
            />
          </div>

          {/* Department Filter */}
          <select
            value={departmentFilter}
            onChange={(e) => {
              setDepartmentFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="h-[38px] px-3 text-xs border border-[#d6e4e8] rounded-[6px] bg-white text-[#466b82] focus:outline-none focus:border-[#087f6d] max-w-[170px]"
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.name}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="h-[38px] px-3 text-xs border border-[#d6e4e8] rounded-[6px] bg-white text-[#466b82] focus:outline-none focus:border-[#087f6d] max-w-[140px]"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          {/* Clear Filters */}
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-semibold text-[#087f6d] hover:underline px-2 py-1.5 transition-colors"
          >
            Clear Filters
          </button>
        </div>

        {/* Department Table */}
        <DepartmentTable
          departments={visibleRows}
          onEdit={(dept) => {
            setEditingDept(dept);
            setModalOpen(true);
          }}
          onDelete={handleDeleteRequest}
          onViewEmployees={handleViewEmployees}
        />

        {/* Empty Search Result */}
        {filteredRows.length === 0 && (
          <div className="py-12 flex flex-col items-center justify-center text-center text-[#628097]">
            <Building2 className="w-10 h-10 mb-2 opacity-50" />
            <h3 className="text-sm font-semibold text-[#092a32]">No matching departments</h3>
            <p className="text-xs text-[#628097] mt-1 max-w-sm">
              Try adjusting your search criteria or clear filters to see all departments.
            </p>
            <Button variant="secondary" size="sm" onClick={clearFilters} className="mt-3">
              Clear Filters
            </Button>
          </div>
        )}

        {/* Pagination Footer matching Image 1 */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#edf3f6] mt-4 text-xs text-[#628097]">
          <span>
            Showing {startItem}–{endItem} of {totalFiltered} departments
          </span>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs text-[#628097]">
              <span>Rows</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="py-1 px-2 border border-[#d6e4e8] rounded-[5px] bg-white text-[#466b82] text-xs focus:outline-none focus:border-[#087f6d]"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </label>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={activePage === 1}
                className="w-7 h-7 inline-flex items-center justify-center rounded-[6px] border border-[#d6e4e8] text-[#466b82] hover:bg-[#edf7f3] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                title="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setCurrentPage(num)}
                  className={`min-w-[28px] h-7 px-2 rounded-[6px] text-xs font-semibold transition-colors ${
                    activePage === num
                      ? 'bg-[#087f6d] text-white shadow-2xs'
                      : 'text-[#466b82] hover:bg-[#edf7f3]'
                  }`}
                >
                  {num}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={activePage >= totalPages}
                className="w-7 h-7 inline-flex items-center justify-center rounded-[6px] border border-[#d6e4e8] text-[#466b82] hover:bg-[#edf7f3] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                title="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Bottom 3 Cards Side-by-Side matching Image 1 */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-[15px]">
        {/* Card 1: Department Overview (Donut) */}
        <DepartmentOverviewChart
          departments={rows}
          total={totalEmployees}
          onSelectDepartment={(deptName) => handleViewEmployees(deptName)}
        />

        {/* Card 2: Department Distribution (Horizontal Bars) */}
        <DepartmentDistributionBars departments={rows} total={totalEmployees} />

        {/* Card 3: Recent Changes */}
        <DepartmentRecentChanges changes={departmentChanges} />
      </section>

      {/* Page Footer matching Image 1 */}
      <footer className="flex justify-between items-center text-[10px] text-[#74909b] pt-3 pb-1 border-t border-[#edf3f6]">
        <span>Hadiya Science · IT Department</span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-[#0b8972]" />
          Department Management
        </span>
      </footer>

      {/* Create / Edit Department Modal */}
      <DepartmentModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingDept(null);
        }}
        onSubmit={handleCreateOrUpdate}
        department={editingDept}
      />

      {/* Delete Confirmation Modal for 0 employees */}
      <ConfirmationModal
        isOpen={!!deptToDelete}
        onClose={() => setDeptToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete department?"
        message={`Delete ${deptToDelete?.name}? There are no employees assigned to this department.`}
        confirmText="Delete Department"
        variant="danger"
      />

      {/* Blocking Modal when department has assigned employees */}
      {blockingDeleteDept && (
        <Modal
          isOpen={true}
          onClose={() => setBlockingDeleteDept(null)}
          title="Move employees before deleting"
          maxWidth="max-w-md"
        >
          <div className="text-xs text-[#466b82] leading-relaxed mb-4">
            <p>
              <strong className="text-[#092a32]">{blockingDeleteDept.name}</strong> has{' '}
              {blockingDeleteDept.count} assigned employee
              {blockingDeleteDept.count === 1 ? '' : 's'}. Move them to another department
              before deleting it. You can also mark the department inactive to keep its records.
            </p>
          </div>
          <ModalActions>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setBlockingDeleteDept(null)}
            >
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                const deptName = blockingDeleteDept.name;
                setBlockingDeleteDept(null);
                handleViewEmployees(deptName);
              }}
            >
              <span>View Employees</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </ModalActions>
        </Modal>
      )}
    </PageContainer>
  );
};

export default DepartmentList;
