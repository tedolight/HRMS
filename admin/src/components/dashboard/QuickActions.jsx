import React from 'react';
import { Wallet, Calendar, ChevronRight } from 'lucide-react';
import Card from '../common/Card';

export const QuickActions = ({ onNavigate }) => {
  return (
    <Card className="p-6 flex flex-col h-full min-h-[310px]">
      <div className="mb-4">
        <h3 className="text-base font-bold text-[#0a4738]">Quick Operations</h3>
        <p className="text-xs text-[#7c988e] font-medium">Your everyday tasks, one click away</p>
      </div>

      <div className="flex-1 flex flex-col gap-3 justify-center">
        {/* Generate Monthly Payroll */}
        <button
          type="button"
          onClick={() => onNavigate?.('/payroll')}
          className="flex items-center gap-3.5 p-3.5 rounded-xl border border-[#dbebe3] bg-white hover:bg-[#f4faf7] hover:border-[#0d6b52]/40 transition-all text-left w-full group cursor-pointer shadow-2xs hover:shadow-xs active:scale-[0.99]"
        >
          <div className="w-10 h-10 rounded-xl bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <strong className="block text-xs font-bold text-[#0a4738] group-hover:text-[#0d6b52] transition-colors leading-tight">
              Generate Monthly Payroll
            </strong>
            <small className="block text-[11px] text-[#7c988e] font-medium mt-0.5 truncate">
              Preview payroll &amp; export Excel
            </small>
          </div>
          <ChevronRight className="w-4 h-4 text-[#7c988e] group-hover:text-[#0d6b52] group-hover:translate-x-0.5 transition-all shrink-0" />
        </button>

        {/* Pending Leave Requests */}
        <button
          type="button"
          onClick={() => onNavigate?.('/leave/requests')}
          className="flex items-center gap-3.5 p-3.5 rounded-xl border border-[#dbebe3] bg-white hover:bg-[#fef8ec] hover:border-[#d4a843]/40 transition-all text-left w-full group cursor-pointer shadow-2xs hover:shadow-xs active:scale-[0.99]"
        >
          <div className="w-10 h-10 rounded-xl bg-[#fef3c7] text-[#b45309] flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <strong className="block text-xs font-bold text-[#0a4738] group-hover:text-[#b45309] transition-colors leading-tight">
              Pending Leave Requests
            </strong>
            <small className="block text-[11px] text-[#7c988e] font-medium mt-0.5 truncate">
              Review workforce time off
            </small>
          </div>
          <ChevronRight className="w-4 h-4 text-[#7c988e] group-hover:text-[#b45309] group-hover:translate-x-0.5 transition-all shrink-0" />
        </button>
      </div>
    </Card>
  );
};

export default QuickActions;
