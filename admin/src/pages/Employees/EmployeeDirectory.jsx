import { useState, useMemo, useRef, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Users,
  Plus,
  CheckCircle,
  Clock,
  Building2,
  Calendar,
  Download,
  Upload,
} from 'lucide-react';
import Card from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import StatCard from '../../components/common/StatCard';
import Modal, { ModalActions } from '../../components/common/Modal';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import EmployeeFilters from '../../components/employees/EmployeeFilters';
import EmployeeTable from '../../components/employees/EmployeeTable';
import EmployeeQuickActions from '../../components/employees/EmployeeQuickActions';
import EmployeeRecentHires from '../../components/employees/EmployeeRecentHires';
import DepartmentOverviewChart from '../../components/departments/DepartmentOverviewChart';
import useAdminStore from '../../store';
import api from '../../services/api/api';
import { PageContainer } from '../../components/common/PageTransition';

const DEPARTMENT_COLORS = [
  '#087f6d',
  '#429aeb',
  '#ef79b5',
  '#ffb832',
  '#429aeb',
  '#9872ec',
];

export const EmployeeDirectory = ({ onNavigate }) => {
  const employees = useAdminStore((state) => state.employees || []);
  const departments = useAdminStore((state) => state.departments || []);
  const hydrateFromBackend = useAdminStore((state) => state.hydrateFromBackend);
  const deleteEmployee = useAdminStore((state) => state.deleteEmployee);
  const updateEmployee = useAdminStore((state) => state.updateEmployee);
  const addEmployee = useAdminStore((state) => state.addEmployee);

  useEffect(() => {
    hydrateFromBackend?.();
  }, [hydrateFromBackend]);

  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [grade, setGrade] = useState('');
  const [status, setStatus] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);

  const [employeeToDelete, setEmployeeToDelete] = useState(null);
  const [viewingEmployee, setViewingEmployee] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [customTempPassword, setCustomTempPassword] = useState('');
  const [issuedTempPassword, setIssuedTempPassword] = useState('');
  const [resettingPassword, setResettingPassword] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importCsvText, setImportCsvText] = useState('');
  const [exportNotice, setExportNotice] = useState(false);
  const fileInputRef = useRef(null);

  // Filtered employees
  const filteredEmployees = useMemo(() => {
    const q = search.toLowerCase().trim();
    return employees.filter((emp) => {
      const name = emp.name || `${emp.firstName || ''} ${emp.lastName || ''}`;
      const matchesSearch =
        !q ||
        name.toLowerCase().includes(q) ||
        (emp.email && emp.email.toLowerCase().includes(q)) ||
        (emp.id && emp.id.toLowerCase().includes(q)) ||
        (emp.department && emp.department.toLowerCase().includes(q));

      const matchesDept = !department || emp.department === department;
      const matchesGrade = !grade || emp.grade === grade;
      const matchesStatus = !status || (emp.status || 'Active') === status;

      return matchesSearch && matchesDept && matchesGrade && matchesStatus;
    });
  }, [employees, search, department, grade, status]);

  // Pagination
  const totalItems = filteredEmployees.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const visibleEmployees = filteredEmployees.slice(
    (activePage - 1) * pageSize,
    activePage * pageSize,
  );
  const startItem = totalItems ? (activePage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(activePage * pageSize, totalItems);

  // Department distribution for the chart
  const departmentRows = useMemo(() => {
    const matchedIds = new Set();
    const rows = departments.map((dept, index) => {
      const matched = employees.filter(
        (emp) =>
          emp.department === dept.name ||
          String(emp.departmentId) === String(dept.id),
      );
      matched.forEach((emp) => matchedIds.add(emp.id));
      return {
        ...dept,
        count: matched.length,
        color: DEPARTMENT_COLORS[index % DEPARTMENT_COLORS.length],
      };
    });

    const extraGroups = new Map();
    employees.forEach((emp) => {
      if (matchedIds.has(emp.id)) return;
      const deptName = emp.department || 'Unassigned';
      extraGroups.set(deptName, (extraGroups.get(deptName) || 0) + 1);
    });

    extraGroups.forEach((count, name) => {
      rows.push({
        id: `extra-${name}`,
        name,
        count,
        color: DEPARTMENT_COLORS[rows.length % DEPARTMENT_COLORS.length],
      });
    });

    return rows;
  }, [departments, employees]);

  // Stats
  const activeCount = employees.filter((e) => (e.status || 'Active') === 'Active').length;
  const onLeaveCount = employees.filter((e) => e.status === 'On Leave').length;
  const activeDeptsWithStaff = departmentRows.filter((d) => d.count > 0).length;
  const currentMonthPrefix = new Date().toISOString().slice(0, 7);
  const currentMonthLabel = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const newHiresThisMonth = employees.filter((e) =>
    String(e.hiredDate || e.joinDate || '').startsWith(currentMonthPrefix)
  ).length;

  const handleClearFilters = () => {
    setSearch('');
    setDepartment('');
    setGrade('');
    setStatus('');
    setCurrentPage(1);
    setSelectedIds([]);
  };

  const handleToggleSelection = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const handleToggleAll = () => {
    const allVisibleSelected = visibleEmployees.every((e) => selectedIds.includes(e.id));
    if (allVisibleSelected) {
      setSelectedIds((prev) =>
        prev.filter((id) => !visibleEmployees.some((e) => e.id === id)),
      );
    } else {
      setSelectedIds((prev) => [
        ...new Set([...prev, ...visibleEmployees.map((e) => e.id)]),
      ]);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateEmployee(id, { status: newStatus });
      toast.success(`Employee status updated to ${newStatus}`);
    } catch (err) {
      toast.error(err?.message || 'Unable to update employee status');
    }
  };

  const handleDeleteConfirm = async () => {
    if (employeeToDelete) {
      const empName = employeeToDelete.name || `${employeeToDelete.firstName || ''} ${employeeToDelete.lastName || ''}`.trim() || 'Employee';
      try {
        await deleteEmployee(employeeToDelete.id);
        setSelectedIds((prev) => prev.filter((id) => id !== employeeToDelete.id));
        toast.success(`Removed ${empName} from directory`);
        setEmployeeToDelete(null);
      } catch (err) {
        toast.error(err?.message || `Unable to remove ${empName}`);
      }
    }
  };

  const handleExport = () => {
    const exportData = selectedIds.length
      ? employees.filter((e) => selectedIds.includes(e.id))
      : filteredEmployees;

    const headers = ['ID', 'Name', 'Email', 'Department', 'Grade', 'Salary', 'Status', 'Hired Date'];
    const rows = exportData.map((e) => [
      e.id,
      `"${e.name || `${e.firstName} ${e.lastName}`}"`,
      `"${e.email || ''}"`,
      `"${e.department || ''}"`,
      `"${e.grade || ''}"`,
      e.basicSalary || e.salary || 0,
      `"${e.status || 'Active'}"`,
      `"${e.hiredDate || e.joinDate || ''}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `employees_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success(`Exported ${exportData.length} employee record${exportData.length === 1 ? '' : 's'} to CSV`);
    setExportNotice(true);
    setTimeout(() => setExportNotice(false), 4000);
  };

  const handleImportCsv = async () => {
    if (!importCsvText.trim()) {
      toast.error('Please paste or upload a CSV file first');
      return;
    }
    try {
      const lines = importCsvText.trim().split('\n');
      if (lines.length <= 1) {
        toast.error('CSV must include a header row and at least one employee row');
        return;
      }
      let count = 0;
      let firstError = '';
      const defaultDept = departments[0]?.name || 'Hadiya Science Information Technology';
      for (let i = 1; i < lines.length; i++) {
        const parts = lines[i].split(',').map((p) => p.replace(/^"|"$/g, '').trim());
        if (parts.length >= 2 && parts[0]) {
          const empId = parts[0] || `HD-IT-${Date.now().toString().slice(-3)}`;
          try {
            await addEmployee({
              id: empId,
              serialNumber: empId,
              name: parts[1] || 'New Employee',
              email: parts[2] || `${empId.toLowerCase().replace(/[^a-z0-9]/g, '')}@hadiya.gov.et`,
              department: parts[3] || defaultDept,
              grade: parts[4] || 'Grade II',
              basicSalary: Number(parts[5]) || 11200,
              status: parts[6] || 'Active',
              hiredDate: parts[7] || new Date().toISOString().slice(0, 10),
            });
            count++;
          } catch (err) {
            if (!firstError) firstError = err?.message || `Row ${i + 1} failed`;
          }
        }
      }
      if (count > 0) {
        toast.success(`Imported ${count} employee${count === 1 ? '' : 's'} successfully`);
      }
      if (firstError) {
        toast.error(firstError);
      } else if (count === 0) {
        toast.error('No valid employee rows found in CSV');
      }
      if (count > 0) {
        setImportModalOpen(false);
        setImportCsvText('');
      }
    } catch {
      toast.error('Failed to parse CSV data');
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setImportCsvText(event.target?.result || '');
    };
    reader.readAsText(file);
  };

  return (
    <PageContainer className="space-y-5">
      {/* Page Heading matching template */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-full bg-[#d8f8ee] text-[#05695c] flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#092a32] tracking-tight">
              Employee Directory
            </h1>
            <p className="text-xs text-[#628097] mt-0.5">
              View and manage all your employees in one place. Search, filter, and take action easily.
            </p>
          </div>
        </div>

        <Button
          onClick={() => {
            if (onNavigate) {
              onNavigate('/employees/new');
            } else {
              window.history.pushState(null, '', '/employees/new');
              window.dispatchEvent(new PopStateEvent('popstate'));
            }
          }}
          className="self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Employee</span>
        </Button>
      </div>

      {/* Top 5 Stat Cards matching template */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3" aria-label="Directory statistics">
        <StatCard
          label="Total Employees"
          value={employees.length}
          icon={Users}
          tone="green"
          detail="Registered personnel"
        />
        <StatCard
          label="Active Employees"
          value={activeCount}
          icon={CheckCircle}
          tone="green"
          detail="Active employment status"
        />
        <StatCard
          label="On Leave"
          value={onLeaveCount}
          icon={Clock}
          tone="green"
          detail="By employee status"
        />
        <StatCard
          label="Departments"
          value={activeDeptsWithStaff}
          icon={Building2}
          tone="green"
          detail="Represented in the roster"
        />
        <StatCard
          label="New Hires (This Month)"
          value={newHiresThisMonth}
          icon={Calendar}
          tone="green"
          detail={currentMonthLabel}
        />
      </section>

      {/* Main Table Card */}
      <Card className="p-4 sm:p-5">
        {/* Filters */}
        <EmployeeFilters
          search={search}
          onSearch={(val) => {
            setSearch(val);
            setCurrentPage(1);
          }}
          department={department}
          grade={grade}
          status={status}
          onFilter={(field, val) => {
            if (field === 'department') setDepartment(val);
            if (field === 'grade') setGrade(val);
            if (field === 'status') setStatus(val);
            setCurrentPage(1);
          }}
          onClear={handleClearFilters}
        />

        {/* Selected Items Banner */}
        {selectedIds.length > 0 && (
          <div className="flex items-center justify-between flex-wrap gap-3 py-2 px-3 rounded-lg bg-[#eff9f5] border border-[#d2efe4] text-xs text-[#087f6d] mb-3">
            <span className="font-semibold">
              {selectedIds.length} employee{selectedIds.length === 1 ? '' : 's'} selected
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="font-medium hover:underline text-[#466b82]"
              >
                Clear selection
              </button>
              <button
                type="button"
                onClick={handleExport}
                className="font-bold flex items-center gap-1.5 hover:underline"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Selected</span>
              </button>
            </div>
          </div>
        )}

        {/* Export Feedback Toast */}
        {exportNotice && (
          <div className="p-2.5 rounded-lg bg-[#e3f5f0] text-[#0b8972] text-xs font-medium mb-3">
            Your CSV export download has started.
          </div>
        )}

        {/* Employee Table */}
        <EmployeeTable
          employees={visibleEmployees}
          selectedIds={selectedIds}
          onToggleSelection={handleToggleSelection}
          onToggleAll={handleToggleAll}
          onSelect={(emp) => setViewingEmployee(emp)}
          onEdit={(emp) => {
            if (onNavigate) {
              onNavigate(`/employees/new?id=${emp.id}`);
            } else {
              window.history.pushState(null, '', `/employees/new?id=${emp.id}`);
              window.dispatchEvent(new PopStateEvent('popstate'));
            }
          }}
          onDelete={(emp) => setEmployeeToDelete(emp)}
          onResetPassword={(emp) => {
            setResetTarget(emp);
            setCustomTempPassword('');
            setIssuedTempPassword('');
          }}
          onStatusChange={handleStatusChange}
        />

        {/* Empty state */}
        {filteredEmployees.length === 0 && (
          <div className="py-12 flex flex-col items-center justify-center text-center text-[#628097]">
            <Users className="w-10 h-10 mb-2 opacity-50" />
            <h3 className="text-sm font-semibold text-[#092a32]">No matching employees</h3>
            <p className="text-xs text-[#628097] mt-1 max-w-sm">
              Try adjusting your search criteria or clear filters to see all staff members.
            </p>
            <Button variant="secondary" size="sm" onClick={handleClearFilters} className="mt-3">
              Clear Filters
            </Button>
          </div>
        )}

        {/* Pagination Footer matching Image 1 */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#edf3f6] mt-4 text-xs text-[#628097]">
          <span>
            Showing {startItem}–{endItem} of {totalItems} employees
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
                &larr;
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
                &rarr;
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Bottom 3 Cards Side-by-Side matching Image 1 */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-[15px]">
        {/* Card 1: Quick Actions */}
        <EmployeeQuickActions
          onAddEmployee={() => {
            if (onNavigate) {
              onNavigate('/employees/new');
            } else {
              window.history.pushState(null, '', '/employees/new');
              window.dispatchEvent(new PopStateEvent('popstate'));
            }
          }}
          onImport={() => setImportModalOpen(true)}
          onExport={handleExport}
          selectedCount={selectedIds.length}
        />

        {/* Card 2: Department Breakdown Donut */}
        <DepartmentOverviewChart
          departments={departmentRows}
          total={employees.length}
          onSelectDepartment={(deptName) => {
            setDepartment((prev) => (prev === deptName ? '' : deptName));
            setCurrentPage(1);
          }}
        />

        {/* Card 3: Recent Hires */}
        <EmployeeRecentHires
          employees={employees}
          onViewAll={() => {
            handleClearFilters();
            window.scrollTo({ top: 300, behavior: 'smooth' });
          }}
          onSelectEmployee={(emp) => setViewingEmployee(emp)}
        />
      </section>

      {/* Callout Banner matching Image 1 */}
      <div className="flex items-center gap-3.5 p-3.5 rounded-[9px] border-4 border-white bg-gradient-to-r from-[#e4faf1] to-[#f6fffa] shadow-[0_2px_8px_rgba(9,42,50,0.02)]">
        <span className="w-10 h-10 rounded-full bg-[#d8f8ee] text-[#0b8972] flex items-center justify-center shrink-0">
          <Users className="w-5 h-5" />
        </span>
        <div>
          <strong className="block text-xs font-bold text-[#092a32]">
            Building a stronger team
          </strong>
          <p className="text-[11px] text-[#628097] mt-0.5">
            Great people make great companies.
          </p>
        </div>
      </div>

      {/* Page Footer matching Image 1 */}
      <footer className="flex justify-between items-center text-[10px] text-[#74909b] pt-3 pb-1 border-t border-[#edf3f6]">
        <span>Hadiya Science · IT Department</span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-[#0b8972]" />
          Employee Directory
        </span>
      </footer>

      {/* Delete Employee Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!employeeToDelete}
        onClose={() => setEmployeeToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete employee record?"
        message={`Are you sure you want to remove ${employeeToDelete?.name || `${employeeToDelete?.firstName} ${employeeToDelete?.lastName}`} (${employeeToDelete?.id})? This will permanently remove their active roster assignment.`}
        confirmText="Delete Record"
        variant="danger"
      />

      {/* View Employee Details Modal */}
      {viewingEmployee && (
        <Modal
          isOpen={true}
          onClose={() => setViewingEmployee(null)}
          title={viewingEmployee.name || `${viewingEmployee.firstName} ${viewingEmployee.lastName}`}
          subtitle={`Employee Record: ${viewingEmployee.id}`}
          maxWidth="max-w-lg"
        >
          <div className="space-y-4 py-2 text-xs">
            <div className="flex items-center gap-3 pb-3 border-b border-[#edf3f6]">
              <div className="w-12 h-12 rounded-full bg-[#e2eee6] text-[#607c56] font-bold text-sm flex items-center justify-center border-2 border-white shadow-sm shrink-0">
                {viewingEmployee.name
                  ? viewingEmployee.name
                      .split(' ')
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join('')
                  : 'EM'}
              </div>
              <div>
                <h3 className="font-bold text-sm text-[#092a32]">
                  {viewingEmployee.name || `${viewingEmployee.firstName} ${viewingEmployee.lastName}`}
                </h3>
                <p className="text-[#628097]">{viewingEmployee.qualification || viewingEmployee.designation}</p>
                <p className="font-mono text-[#087f6d]">{viewingEmployee.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[#8ea4b2] block text-[10px]">Department</span>
                <span className="font-semibold text-[#092a32]">{viewingEmployee.department}</span>
              </div>
              <div>
                <span className="text-[#8ea4b2] block text-[10px]">Civil Job Grade</span>
                <span className="font-semibold text-[#092a32]">{viewingEmployee.grade}</span>
              </div>
              <div>
                <span className="text-[#8ea4b2] block text-[10px]">Basic Salary</span>
                <span className="font-semibold text-[#092a32]">
                  ETB {Number(viewingEmployee.basicSalary || viewingEmployee.salary || 0).toLocaleString('en-US')}
                </span>
              </div>
              <div>
                <span className="text-[#8ea4b2] block text-[10px]">Status</span>
                <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#ddf7e9] text-[#07814c]">
                  {viewingEmployee.status || 'Active'}
                </span>
              </div>
              <div>
                <span className="text-[#8ea4b2] block text-[10px]">Hired Date</span>
                <span className="font-semibold text-[#092a32]">{viewingEmployee.hiredDate || viewingEmployee.joinDate}</span>
              </div>
              <div>
                <span className="text-[#8ea4b2] block text-[10px]">Employment Type</span>
                <span className="font-semibold text-[#092a32]">{viewingEmployee.employmentType || 'Permanent'}</span>
              </div>
            </div>
          </div>
          <ModalActions>
            <Button variant="secondary" size="sm" onClick={() => setViewingEmployee(null)}>
              Close
            </Button>
          </ModalActions>
        </Modal>
      )}

      {/* CSV Import Modal */}
      {importModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setImportModalOpen(false)}
          title="Import Employees via CSV"
          subtitle="Bulk upload employee personnel records"
          maxWidth="max-w-lg"
        >
          <div className="space-y-4 py-2">
            <div className="p-4 border-2 border-dashed border-[#a5d7ca] rounded-xl text-center bg-[#f7fcfa]">
              <Upload className="w-8 h-8 text-[#087f6d] mx-auto mb-2" />
              <p className="text-xs font-semibold text-[#092a32]">
                Select a CSV file to upload
              </p>
              <p className="text-[10px] text-[#628097] mt-0.5 mb-3">
                Columns: ID, Full Name, Email, Department, Job Grade, Basic Salary, Status, Hired Date
              </p>
              <input
                type="file"
                ref={fileInputRef}
                accept=".csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button
                variant="secondary"
                size="sm"
                type="button"
                onClick={() => fileInputRef.current?.click()}
              >
                Browse CSV File
              </Button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#092a32] mb-1">
                Or paste CSV content directly:
              </label>
              <textarea
                rows="5"
                value={importCsvText}
                onChange={(e) => setImportCsvText(e.target.value)}
                placeholder="ID,Name,Email,Department,Grade,Salary,Status,HiredDate"
                className="w-full p-2.5 text-xs font-mono rounded-lg border border-[#d6e4e8] bg-white focus:outline-none focus:border-[#087f6d]"
              />
            </div>
          </div>
          <ModalActions>
            <Button variant="secondary" size="sm" onClick={() => setImportModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleImportCsv}
              disabled={!importCsvText.trim()}
            >
              Import Employees
            </Button>
          </ModalActions>
        </Modal>
      )}

      {/* Admin Reset Employee Password Modal */}
      {resetTarget && (
        <Modal
          isOpen={true}
          onClose={() => {
            setResetTarget(null);
            setCustomTempPassword('');
            setIssuedTempPassword('');
          }}
          title="Reset Employee Password"
          subtitle={`${resetTarget.name} (${resetTarget.id})`}
          maxWidth="max-w-md"
        >
          <div className="space-y-4 py-2 text-xs">
            <p className="text-[#516d63] leading-relaxed">
              Issue a temporary password stored securely in MySQL. The employee will be prompted to set a new password on their next sign-in.
            </p>
            <div>
              <label className="block font-semibold text-[#092a32] mb-1">
                Optional Custom Temporary Password
              </label>
              <input
                type="text"
                value={customTempPassword}
                onChange={(e) => setCustomTempPassword(e.target.value)}
                placeholder="Leave blank to auto-generate a secure password"
                className="w-full px-3 py-2 rounded-lg border border-[#d6e4e8] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
              />
            </div>

            {issuedTempPassword && (
              <div className="p-3 rounded-xl bg-[#e6f7f1] border border-[#bde6d7] text-[#05695c]">
                Temporary Password Issued:{' '}
                <strong className="font-mono select-all">{issuedTempPassword}</strong>
              </div>
            )}
          </div>
          <ModalActions>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setResetTarget(null);
                setCustomTempPassword('');
                setIssuedTempPassword('');
              }}
            >
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={resettingPassword}
              onClick={async () => {
                if (
                  customTempPassword.trim() &&
                  (customTempPassword.trim().length < 8 ||
                    !/[A-Za-z]/.test(customTempPassword) ||
                    !/\d/.test(customTempPassword))
                ) {
                  toast.error('Password must be at least 8 characters with letters and numbers.');
                  return;
                }
                setResettingPassword(true);
                try {
                  const res = await api.post(`/admin/employees/${resetTarget.id}/reset-password`, {
                    ...(customTempPassword.trim() ? { temporaryPassword: customTempPassword.trim() } : {}),
                  });
                  const tempPw = res?.data?.temporaryPassword || res?.temporaryPassword || '';
                  setIssuedTempPassword(tempPw);
                  toast.success(`Temporary password issued for ${resetTarget.name}.`);
                } catch (err) {
                  toast.error(err.message || 'Unable to reset employee password.');
                } finally {
                  setResettingPassword(false);
                }
              }}
            >
              {resettingPassword ? 'Resetting…' : 'Issue Temporary Password'}
            </Button>
          </ModalActions>
        </Modal>
      )}
    </PageContainer>
  );
};

export default EmployeeDirectory;
