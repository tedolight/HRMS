import React from 'react';
import { Download, X } from 'lucide-react';
import DeductionBreakdown from './DeductionBreakdown';
import useEmployeeStore from '../../store';

export default function PayslipModal({ slip, onClose, onDownload }) {
  const { user } = useEmployeeStore();
  if (!slip) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs select-none">
      <div className="bg-white border border-[#dbebe3] rounded-2xl shadow-2xl w-full max-w-xl p-6 sm:p-7 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-[#dbebe3] mb-5">
          <div>
            <h3 className="text-base font-bold text-[#0a4738]">
              Payslip Details · {slip.month}
            </h3>
            <p className="text-xs text-[#7c988e]">Reference Code: {slip.id}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-[#879eab] hover:text-[#0a4738]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div className="p-3.5 rounded-xl bg-[#f8fbfc] border border-[#dbebe3] grid grid-cols-2 gap-2">
            <div>
              <span className="text-[#7c988e] block text-[11px]">Employee Name</span>
              <span className="font-semibold text-[#0a4738]">{user?.fullName}</span>
            </div>
            <div>
              <span className="text-[#7c988e] block text-[11px]">Serial / ID</span>
              <span className="font-semibold text-[#0a4738]">{user?.serialNumber}</span>
            </div>
            <div>
              <span className="text-[#7c988e] block text-[11px]">Department</span>
              <span className="font-semibold text-[#0a4738]">{user?.department}</span>
            </div>
            <div>
              <span className="text-[#7c988e] block text-[11px]">Bank Account</span>
              <span className="font-mono text-[#0a4738]">{user?.accountNumber}</span>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-xs text-[#0d6b52] uppercase tracking-wider mb-2">
              Earnings Breakdown
            </h4>
            <div className="border border-[#dbebe3] rounded-xl overflow-hidden divide-y divide-[#f4faf7]">
              <div className="flex justify-between p-2.5 bg-white">
                <span className="text-[#516d63]">Basic Base Salary</span>
                <span className="font-semibold text-[#0a4738]">ETB {slip.basicSalary.toLocaleString()}</span>
              </div>
              <div className="flex justify-between p-2.5 bg-white">
                <span className="text-[#516d63]">Allowances</span>
                <span className="font-semibold text-[#0a4738]">ETB {slip.allowances.toLocaleString()}</span>
              </div>
              <div className="flex justify-between p-2.5 bg-[#f8fbfc] font-bold">
                <span>Total Gross Earnings</span>
                <span className="text-[#0d6b52]">ETB {slip.gross.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-xs text-[#b33450] uppercase tracking-wider mb-2">
              Statutory Deductions
            </h4>
            <DeductionBreakdown record={slip} />
          </div>

          <div className="p-4 rounded-xl bg-[#e6f7f1] border border-[#c1e8df] flex justify-between items-center">
            <div>
              <span className="text-[11px] font-semibold text-[#0d6b52] block uppercase">
                Net Take-Home Pay
              </span>
              <span className="text-xl font-extrabold text-[#0d6b52]">
                ETB {slip.netPay.toLocaleString()}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onDownload?.(slip)}
              className="px-4 py-2 rounded-lg bg-[#0d6b52] hover:bg-[#066756] text-white font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

