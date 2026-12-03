import React, { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { PageContainer, PageItem } from '../../components/common/PageTransition';
import {
  GraduationCap,
  Plus,
  Search,
  Users,
  TrendingUp,
  Award,
  Edit2,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  Info,
} from 'lucide-react';
import Card from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import GradeModal from '../../components/grades/GradeModal';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import useAdminStore from '../../store';
import { formatCurrency } from '../../utils/formatters/formatCurrency';

export const GradeList = ({ onNavigate }) => {
  const storeGrades = useAdminStore((state) => state.grades) || [];
  const employees = useAdminStore((state) => state.employees) || [];
  const addGrade = useAdminStore((state) => state.addGrade);
  const deleteGrade = useAdminStore((state) => state.deleteGrade);

  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('reference');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGrade, setEditingGrade] = useState(null);
  const [deletingGrade, setDeletingGrade] = useState(null);

  // Default grades if empty
  const defaultGrades = useMemo(() => {
    if (storeGrades.length > 0) return storeGrades;
    return [
      { id: '1', name: 'Junior IT Officer', salary: 8500 },
      { id: '2', name: 'Software Engineer', salary: 16500 },
      { id: '3', name: 'Senior Systems Administrator', salary: 22000 },
      { id: '4', name: 'Lead Cloud Architect', salary: 28500 },
      { id: '5', name: 'Director of IT Services', salary: 38500 },
    ];
  }, [storeGrades]);

  // Enrich grades with staff counts
  const enrichedRows = useMemo(() => {
    return defaultGrades.map((g) => {
      const count = employees.filter((e) => {
        const empGrade = e.grade || e.salaryGrade || '';
        return (
          empGrade.toLowerCase() === g.name.toLowerCase() ||
          empGrade.includes(g.id)
        );
      }).length;
      return {
        ...g,
        staffCount: count,
      };
    });
  }, [defaultGrades, employees]);

  const assignedCount = enrichedRows.reduce((sum, g) => sum + g.staffCount, 0);
  const salaries = enrichedRows.map((g) => Number(g.salary) || 0).filter((s) => s > 0);
  const minSalary = salaries.length ? Math.min(...salaries) : 0;
  const maxSalary = salaries.length ? Math.max(...salaries) : 0;
  const avgSalary = salaries.length
    ? Math.round(salaries.reduce((a, b) => a + b, 0) / salaries.length)
    : 0;

  // Filter & sort
  const filteredRows = useMemo(() => {
    const q = search.toLowerCase().trim();
    const list = enrichedRows.filter((g) => {
      return !q || g.name.toLowerCase().includes(q) || `#${g.id}`.includes(q);
    });

    if (sort === 'salary-asc') {
      list.sort((a, b) => (Number(a.salary) || 0) - (Number(b.salary) || 0));
    } else if (sort === 'salary-desc') {
      list.sort((a, b) => (Number(b.salary) || 0) - (Number(a.salary) || 0));
    } else if (sort === 'title') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
  }, [enrichedRows, search, sort]);

  // Pagination
  const totalItems = filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const visibleRows = filteredRows.slice((activePage - 1) * pageSize, activePage * pageSize);
  const startItem = totalItems ? (activePage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(activePage * pageSize, totalItems);

  const handleSaveGrade = (gradeData) => {
    if (editingGrade) {
      if (deleteGrade && addGrade) {
        deleteGrade(editingGrade.id);
        addGrade(gradeData);
        toast.success(`Updated grade "${gradeData.name || editingGrade.name}"`);
      }
    } else {
      if (addGrade) {
        addGrade({
          ...gradeData,
          id: String(Date.now()).slice(-4),
        });
        toast.success(`Created grade "${gradeData.name}"`);
      }
    }
    setModalOpen(false);
    setEditingGrade(null);
  };

  const handleConfirmDelete = () => {
    if (deletingGrade && deleteGrade) {
      const name = deletingGrade.name;
      deleteGrade(deletingGrade.id);
      toast.success(`Deleted grade "${name}"`);
    }
    setDeletingGrade(null);
  };

  return (
    <PageContainer className="space-y-6 pb-12 min-w-0">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-full bg-[#d8f8ee] text-[#05695c] flex items-center justify-center shrink-0">
            <GraduationCap className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#092a32] tracking-tight">
              Job Grades &amp; Salary Scales
            </h1>
            <p className="text-xs text-[#628097] mt-0.5">
              Manage civil service job grades and base salaries for Hadiya Science IT Department.
            </p>
          </div>
        </div>

        <div>
          <Button
            variant="primary"
            onClick={() => {
              setEditingGrade(null);
              setModalOpen(true);
            }}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Job Grade</span>
          </Button>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 flex flex-col justify-between min-h-[110px]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium text-[#5c768a]">Configured Grades</span>
            <span className="w-8 h-8 rounded-full bg-[#dcfce7] text-[#15803d] flex items-center justify-center">
              <GraduationCap className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-[#092a32] tracking-tight">{enrichedRows.length}</p>
            <p className="text-[10px] text-[#628097] mt-1">Defined salary grades</p>
          </div>
        </Card>

        <Card className="p-4 flex flex-col justify-between min-h-[110px]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium text-[#5c768a]">Assigned Staff</span>
            <span className="w-8 h-8 rounded-full bg-[#e0f2fe] text-[#0369a1] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-[#092a32] tracking-tight">{assignedCount}</p>
            <p className="text-[10px] text-[#628097] mt-1">Staff currently in grades</p>
          </div>
        </Card>

        <Card className="p-4 flex flex-col justify-between min-h-[110px]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium text-[#5c768a]">Lowest Base Salary</span>
            <span className="w-8 h-8 rounded-full bg-[#fef3c7] text-[#b45309] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-[#092a32] tracking-tight">
              ETB {minSalary.toLocaleString()}
            </p>
            <p className="text-[10px] text-[#628097] mt-1">Entry grade rate</p>
          </div>
        </Card>

        <Card className="p-4 flex flex-col justify-between min-h-[110px]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium text-[#5c768a]">Highest Base Salary</span>
            <span className="w-8 h-8 rounded-full bg-[#ede9fe] text-[#6d28d9] flex items-center justify-center">
              <Award className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-[#092a32] tracking-tight">
              ETB {maxSalary.toLocaleString()}
            </p>
            <p className="text-[10px] text-[#628097] mt-1">Top grade rate</p>
          </div>
        </Card>
      </div>

      {/* Main Table Card */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#092a32] flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[#087f6d]" />
              <span>Civil Service Salary Grades</span>
            </h2>
            <p className="text-xs text-[#628097] mt-0.5">
              Official job grades and monthly base salaries for public service IT positions.
            </p>
          </div>
          <span className="text-xs text-[#628097] font-medium">
            {filteredRows.length} of {enrichedRows.length} grades
          </span>
        </div>

        {/* Filters */}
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
              placeholder="Search by grade title or ID…"
              className="w-full h-10 pl-9 pr-3 text-xs border border-[#d6e4e8] rounded-lg text-[#092a32] placeholder-[#628097] bg-white focus:outline-none focus:border-[#087f6d]"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setCurrentPage(1);
            }}
            className="h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          >
            <option value="reference">Default order</option>
            <option value="title">Title (A–Z)</option>
            <option value="salary-asc">Base salary (low to high)</option>
            <option value="salary-desc">Base salary (high to low)</option>
          </select>

          {!!search && (
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setSort('reference');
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
          <table className="w-full text-left text-xs border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-[#f6f9fb] text-[#5c768a] text-[9.5px] uppercase tracking-wider font-bold border-b border-[#e6eff2]">
                <th className="py-3 px-3.5 w-[12%]">REFERENCE</th>
                <th className="py-3 px-3.5 w-[38%]">JOB GRADE / TITLE</th>
                <th className="py-3 px-3.5 w-[20%]">BASE SALARY (ETB)</th>
                <th className="py-3 px-3.5 w-[15%]">ASSIGNED STAFF</th>
                <th className="py-3 px-3.5 w-[15%] text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3f6]">
              {visibleRows.map((grade) => (
                <tr key={grade.id} className="hover:bg-[#f9fcfb] transition-colors">
                  <td className="py-3.5 px-3.5 font-mono text-[11px] text-[#547082] font-semibold">
                    #{grade.id}
                  </td>
                  <td className="py-3.5 px-3.5 font-bold text-xs text-[#092a32]">
                    {grade.name}
                  </td>
                  <td className="py-3.5 px-3.5 font-semibold text-[#087f6d] text-xs">
                    ETB {Number(grade.salary || 0).toLocaleString()}.00
                  </td>
                  <td className="py-3.5 px-3.5">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#e0f5ef] text-[#05695c]">
                      {grade.staffCount} {grade.staffCount === 1 ? 'staff' : 'staff'}
                    </span>
                  </td>
                  <td className="py-3.5 px-3.5 text-right space-x-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGrade(grade);
                        setModalOpen(true);
                      }}
                      className="p-1.5 text-[#628097] hover:text-[#087f6d] hover:bg-[#e0f5ef] rounded transition-colors inline-block"
                      title="Edit grade"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingGrade(grade)}
                      className="p-1.5 text-[#628097] hover:text-[#b4213e] hover:bg-[#ffe3e8] rounded transition-colors inline-block"
                      title="Delete grade"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[#628097]">
                    No job grades match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#edf3f6] mt-4 text-xs text-[#628097]">
          <span>
            Showing {startItem}–{endItem} of {totalItems} grades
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

      {/* 3 Bottom Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="p-5">
          <h3 className="text-xs font-bold text-[#092a32] flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-[#087f6d]" />
            <span>Salary Range</span>
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-[#edf3f6]">
              <span className="text-[#628097]">Minimum</span>
              <strong className="text-[#092a32]">ETB {minSalary.toLocaleString()}.00</strong>
            </div>
            <div className="flex justify-between py-1 border-b border-[#edf3f6]">
              <span className="text-[#628097]">Average</span>
              <strong className="text-[#092a32]">ETB {avgSalary.toLocaleString()}.00</strong>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-[#628097]">Maximum</span>
              <strong className="text-[#092a32]">ETB {maxSalary.toLocaleString()}.00</strong>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-xs font-bold text-[#092a32] flex items-center gap-2 mb-3">
            <Users className="w-4 h-4 text-[#087f6d]" />
            <span>Staff Distribution</span>
          </h3>
          <div className="space-y-3 text-xs">
            {enrichedRows.slice(0, 3).map((g) => {
              const pct = assignedCount ? Math.round((g.staffCount / assignedCount) * 100) : 0;
              return (
                <div key={g.id}>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="font-medium text-[#092a32] truncate max-w-[180px]">{g.name}</span>
                    <span className="text-[#628097]">{g.staffCount} staff ({pct}%)</span>
                  </div>
                  <div className="w-full bg-[#f0f4f6] h-1.5 rounded-full overflow-hidden">
                    <div className="bg-[#087f6d] h-full rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-xs font-bold text-[#092a32] flex items-center gap-2 mb-2">
            <Info className="w-4 h-4 text-[#087f6d]" />
            <span>Civil Service Guidelines</span>
          </h3>
          <p className="text-[11px] text-[#628097] leading-relaxed">
            Base salaries are set according to the regional Civil Service Commission pay structure. Step increments, allowances, and ERCA income taxes are computed automatically from these baseline figures.
          </p>
        </Card>
      </div>

      {/* Grade Modal */}
      {modalOpen && (
        <GradeModal
          isOpen={modalOpen}
          grade={editingGrade}
          onSave={handleSaveGrade}
          onClose={() => {
            setModalOpen(false);
            setEditingGrade(null);
          }}
        />
      )}

      {/* Confirmation Modal */}
      {deletingGrade && (
        <ConfirmationModal
          isOpen={!!deletingGrade}
          title="Delete Salary Grade?"
          message={`Are you sure you want to remove "${deletingGrade.name}"? Employees currently mapped to this grade will need reclassification.`}
          confirmText="Delete Grade"
          cancelText="Cancel"
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeletingGrade(null)}
        />
      )}
    </PageContainer>
  );
};

export default GradeList;
