import React from 'react';
import { CalendarDays, ArrowRight } from 'lucide-react';
import useEmployeeStore from '../../store';

export default function LeaveBalanceCard({ onNavigate }) {
  const { leaveBalances } = useEmployeeStore();

  return (
    <div
      onClick={() => onNavigate?.('/leave')}
      className="bg-white border border-[#dbebe3] hover:border-[#b8dad3] rounded-2xl p-5 shadow-sm transition-all cursor-pointer flex flex-col justify-between group"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#516d63]">Leave Balance</span>
        <div className="w-8 h-8 rounded-lg bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center">
          <CalendarDays className="w-4 h-4" />
        </div>
      </div>
      <div className="my-3">
        <span className="text-3xl font-bold text-[#0a4738]">{leaveBalances.annual.remaining}</span>
        <span className="text-xs text-[#7c988e] ml-1.5">/ {leaveBalances.annual.total} days remaining</span>
      </div>
      <div className="flex items-center justify-between text-xs text-[#0d6b52] font-semibold pt-2 border-t border-[#f4faf7]">
        <span>View Leave History</span>
        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
      </div>
    </div>
  );
}

