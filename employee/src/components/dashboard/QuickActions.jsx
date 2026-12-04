import React from 'react';
import { UserRound, Briefcase, DollarSign, AlertCircle, ArrowRight } from 'lucide-react';

export default function QuickActions({ onNavigate }) {
  return (
    <div className="bg-white border border-[#dbebe3] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
      <div>
        <h3 className="text-sm font-bold text-[#0a4738] mb-4">Quick Shortcuts</h3>
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => onNavigate?.('/profile')}
            className="w-full flex items-center justify-between p-3 rounded-xl border border-[#dbebe3] hover:bg-[#f8fbfc] hover:border-[#c1e8df] text-xs font-semibold text-[#0a4738] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <UserRound className="w-4 h-4 text-[#516d63]" />
              Update Profile Details
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#879eab]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate?.('/career')}
            className="w-full flex items-center justify-between p-3 rounded-xl border border-[#dbebe3] hover:bg-[#f8fbfc] hover:border-[#c1e8df] text-xs font-semibold text-[#0a4738] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <Briefcase className="w-4 h-4 text-[#516d63]" />
              Career Progression
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#879eab]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate?.('/payroll')}
            className="w-full flex items-center justify-between p-3 rounded-xl border border-[#dbebe3] hover:bg-[#f8fbfc] hover:border-[#c1e8df] text-xs font-semibold text-[#0a4738] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <DollarSign className="w-4 h-4 text-[#516d63]" />
              Monthly Payslips
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#879eab]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate?.('/profile/security')}
            className="w-full flex items-center justify-between p-3 rounded-xl border border-[#dbebe3] hover:bg-[#f8fbfc] hover:border-[#c1e8df] text-xs font-semibold text-[#0a4738] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#516d63]" />
              Security & Password
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#879eab]" />
          </button>
        </div>
      </div>

      <div className="mt-6 p-3 rounded-xl bg-[#e6f7f1]/40 border border-[#c1e8df] text-center">
        <p className="text-[11px] text-[#0d6b52] font-semibold">
          Hadiya Zone Science & IT Dept
        </p>
        <p className="text-[10px] text-[#7c988e]">HR Administration Portal v2.0</p>
      </div>
    </div>
  );
}

