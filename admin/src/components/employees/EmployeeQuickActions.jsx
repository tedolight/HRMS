import React from 'react';
import Card from '../common/Card';
import { Zap, Plus, Upload, Download, ChevronRight } from 'lucide-react';

export default function EmployeeQuickActions({
  onAddEmployee,
  onImport,
  onExport,
  isExporting = false,
  selectedCount = 0,
}) {
  return (
    <Card className="p-4 sm:p-5 flex flex-col justify-between">
      <div>
        <h2 className="flex items-center gap-2 text-xs font-bold text-[#092a32] mb-3">
          <Zap className="w-4 h-4 text-[#087f6d]" />
          <span>Quick Actions</span>
        </h2>

        <div className="space-y-2 mt-2">
          {/* Add New Employee */}
          <button
            type="button"
            onClick={onAddEmployee}
            className="flex items-center gap-2.5 p-2 rounded-lg border border-[#e3eef2] bg-white hover:bg-[#f7fcfa] hover:border-[#a5d7ca] w-full text-left transition-all group cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-[#e3f5f0] text-[#0b8972] flex items-center justify-center shrink-0">
              <Plus className="w-4 h-4" />
            </span>
            <span className="flex-1 min-w-0">
              <strong className="block text-[11px] font-semibold text-[#092a32] group-hover:text-[#087f6d] transition-colors">
                Add New Employee
              </strong>
              <small className="block text-[9.5px] text-[#628097]">
                Register a new team member
              </small>
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-[#7b98a7] group-hover:text-[#087f6d] transition-colors" />
          </button>

          {/* Import Employees */}
          <button
            type="button"
            onClick={onImport}
            className="flex items-center gap-2.5 p-2 rounded-lg border border-[#e3eef2] bg-white hover:bg-[#f7fcfa] hover:border-[#a5d7ca] w-full text-left transition-all group cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-[#e3f5f0] text-[#0b8972] flex items-center justify-center shrink-0">
              <Upload className="w-4 h-4" />
            </span>
            <span className="flex-1 min-w-0">
              <strong className="block text-[11px] font-semibold text-[#092a32] group-hover:text-[#087f6d] transition-colors">
                Import Employees
              </strong>
              <small className="block text-[9.5px] text-[#628097]">
                Bulk import from a CSV file
              </small>
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-[#7b98a7] group-hover:text-[#087f6d] transition-colors" />
          </button>

          {/* Export Employees */}
          <button
            type="button"
            onClick={onExport}
            disabled={isExporting}
            className="flex items-center gap-2.5 p-2 rounded-lg border border-[#e3eef2] bg-white hover:bg-[#f7fcfa] hover:border-[#a5d7ca] w-full text-left transition-all group cursor-pointer disabled:opacity-60"
          >
            <span className="w-8 h-8 rounded-full bg-[#e3f5f0] text-[#0b8972] flex items-center justify-center shrink-0">
              <Download className="w-4 h-4" />
            </span>
            <span className="flex-1 min-w-0">
              <strong className="block text-[11px] font-semibold text-[#092a32] group-hover:text-[#087f6d] transition-colors">
                {isExporting
                  ? 'Preparing export…'
                  : selectedCount > 0
                  ? `Export Selected (${selectedCount})`
                  : 'Export Employees'}
              </strong>
              <small className="block text-[9.5px] text-[#628097]">
                {selectedCount > 0
                  ? 'Download selected employee records'
                  : 'Download the filtered employee list'}
              </small>
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-[#7b98a7] group-hover:text-[#087f6d] transition-colors" />
          </button>
        </div>
      </div>
    </Card>
  );
}
