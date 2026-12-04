import React, { useState, useMemo } from 'react';
import { toast } from 'sonner';
import {
  BarChart3,
  Search,
  Download,
  FileText,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';
import Card from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import useAdminStore from '../../store';
import { PageContainer, PageItem } from '../../components/common/PageTransition';

const REPORT_CATEGORIES = [
  { value: 'Payroll', label: 'Payroll & Compensation', badge: 'bg-[#e0f5ed] text-[#076755]' },
  { value: 'Attendance', label: 'Attendance & Punctuality', badge: 'bg-[#fff5bf] text-[#8d5700]' },
  { value: 'Workforce', label: 'Workforce Demographics', badge: 'bg-[#e0ecfc] text-[#245389]' },
  { value: 'Leave', label: 'Annual Leave Accrual & Utilization', badge: 'bg-[#f0e8fb] text-[#6d45a3]' },
  { value: 'Compliance', label: 'Compliance & Discipline Audits', badge: 'bg-[#ffe3e8] text-[#b4213e]' },
];

export const Reports = () => {
  const storeReports = useAdminStore((state) => state.reports) || [];

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Default reports if empty
  const defaultReports = useMemo(() => {
    if (storeReports.length > 0) return storeReports;
    return [
      {
        id: 'REP-2026-11',
        title: 'Monthly Payroll & ERCA Tax Withholding Audit',
        category: 'Payroll',
        submittedBy: 'HR Finance Desk',
        date: '2026-11-20',
        fileSize: '450 KB',
        status: 'Generated',
      },
      {
        id: 'REP-2026-10',
        title: 'Departmental Attendance Compliance & Delay Summary',
        category: 'Attendance',
        submittedBy: 'System Automation',
        date: '2026-11-15',
        fileSize: '320 KB',
        status: 'Generated',
      },
      {
        id: 'REP-2026-09',
        title: 'Fiscal Year 2019 E.C. Leave Liability Analysis',
        category: 'Leave',
        submittedBy: 'HR Operations',
        date: '2026-11-01',
        fileSize: '580 KB',
        status: 'Generated',
      },
      {
        id: 'REP-2026-08',
        title: 'Civil Service Headcount & Grade Allocation Breakdown',
        category: 'Workforce',
        submittedBy: 'Directorate Office',
        date: '2026-10-25',
        fileSize: '720 KB',
        status: 'Generated',
      },
    ];
  }, [storeReports]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return defaultReports.filter((r) => {
      const matchesSearch =
        !q ||
        r.title?.toLowerCase().includes(q) ||
        r.id?.toLowerCase().includes(q) ||
        r.submittedBy?.toLowerCase().includes(q);
      const matchesCat = !category || r.category === category;
      return matchesSearch && matchesCat;
    });
  }, [defaultReports, search, category]);

  // Pagination
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const visibleRows = filtered.slice((activePage - 1) * pageSize, activePage * pageSize);
  const startItem = totalItems ? (activePage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(activePage * pageSize, totalItems);

  const handleDownload = (report) => {
    const data = JSON.stringify(report, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.id || 'report'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded "${report.title || report.id}"`);
  };

  return (
    <PageContainer className="space-y-6 pb-12 min-w-0">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-full bg-[#e3efff] text-[#245a91] flex items-center justify-center shrink-0">
            <BarChart3 className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[#092a32] tracking-tight">
              System Reports &amp; Employee Submissions
            </h1>
            <p className="text-xs text-[#628097] mt-0.5">
              Reports, technical summaries, and inquiries submitted to HR management.
            </p>
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#092a32] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#245a91]" />
              <span>Available Reports</span>
            </h2>
            <p className="text-xs text-[#628097] mt-0.5">
              Automated operational summaries and workforce analytics exports.
            </p>
          </div>
          <span className="text-xs text-[#628097] font-medium">
            {filtered.length} of {defaultReports.length} reports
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
              placeholder="Search reports by title, ID, or submitter…"
              className="w-full h-10 pl-9 pr-3 text-xs border border-[#d6e4e8] rounded-lg text-[#092a32] placeholder-[#628097] bg-white focus:outline-none focus:border-[#087f6d]"
            />
          </div>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setCurrentPage(1);
            }}
            className="h-10 px-3 border border-[#d6e4e8] rounded-lg text-xs bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
          >
            <option value="">All Report Categories</option>
            {REPORT_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          {!!(search || category) && (
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setCategory('');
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
          <table className="w-full text-left text-xs border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-[#f6f9fb] text-[#5c768a] text-[9.5px] uppercase tracking-wider font-bold border-b border-[#e6eff2]">
                <th className="py-3 px-3.5 w-[16%]">REPORT ID</th>
                <th className="py-3 px-3.5 w-[36%]">TITLE / SUMMARY</th>
                <th className="py-3 px-3.5 w-[16%]">CATEGORY</th>
                <th className="py-3 px-3.5 w-[16%]">SUBMITTED BY</th>
                <th className="py-3 px-3.5 w-[10%]">DATE</th>
                <th className="py-3 px-3.5 text-right w-[6%]">EXPORT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3f6]">
              {visibleRows.map((r) => {
                const catObj = REPORT_CATEGORIES.find((c) => c.value === r.category);
                const badgeColor = catObj ? catObj.badge : 'bg-[#e0ecfc] text-[#245389]';

                return (
                  <tr key={r.id} className="hover:bg-[#f9fcfb] transition-colors">
                    <td className="py-3.5 px-3.5 font-mono text-[11px] text-[#547082] font-semibold">
                      {r.id}
                    </td>
                    <td className="py-3.5 px-3.5 font-bold text-xs text-[#092a32]">
                      {r.title}
                      <span className="block font-normal text-[10.5px] text-[#628097] mt-0.5">
                        File payload: {r.fileSize}
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold ${badgeColor}`}>
                        {r.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5 text-[#466b82] text-xs">
                      {r.submittedBy}
                    </td>
                    <td className="py-3.5 px-3.5 text-[#628097] text-xs whitespace-nowrap">
                      {r.date}
                    </td>
                    <td className="py-3.5 px-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDownload(r)}
                        className="p-1.5 text-[#087f6d] hover:bg-[#e0f5ef] rounded transition-colors inline-block"
                        title="Download report data"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#628097]">
                    <FileText className="w-8 h-8 text-[#245a91] mx-auto mb-2 opacity-50" />
                    <p className="font-bold text-sm text-[#092a32]">
                      {search || category ? 'No matching reports' : 'No reports available'}
                    </p>
                    <p className="text-xs mt-1">
                      {search || category
                        ? 'Try another search keyword or category.'
                        : 'Generated periodic system reports will appear here.'}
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
            Showing {startItem}–{endItem} of {totalItems} reports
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
    </PageContainer>
  );
};

export default Reports;
