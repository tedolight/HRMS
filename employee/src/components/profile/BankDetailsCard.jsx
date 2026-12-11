import React from 'react';
import { CreditCard } from 'lucide-react';
import useEmployeeStore from '../../store';

export default function BankDetailsCard() {
  const { user } = useEmployeeStore();

  return (
    <div className="bg-white border border-[#dbebe3] rounded-2xl p-6 shadow-sm space-y-4">
      <div className="flex items-center gap-2 pb-3 border-b border-[#f4faf7]">
        <CreditCard className="w-4 h-4 text-[#0d6b52]" />
        <h3 className="text-xs font-bold text-[#0a4738] uppercase tracking-wider">
          Compensation & Banking
        </h3>
      </div>

      <div className="space-y-3 text-xs">
        <div>
          <span className="text-[#7c988e] block text-[11px]">Bank Name</span>
          <span className="font-semibold text-[#0a4738]">{user?.bankName}</span>
        </div>
        <div>
          <span className="text-[#7c988e] block text-[11px]">Account Number</span>
          <span className="font-mono font-semibold text-[#0a4738]">{user?.accountNumber}</span>
        </div>
        <div>
          <span className="text-[#7c988e] block text-[11px]">Monthly Base Salary</span>
          <span className="font-bold text-[#0d6b52] text-sm">ETB {user?.baseSalary?.toLocaleString()}</span>
        </div>
        <div>
          <span className="text-[#7c988e] block text-[11px]">Payment Method</span>
          <span className="font-semibold text-[#0a4738]">Direct Bank Deposit</span>
        </div>
        <div>
          <span className="text-[#7c988e] block text-[11px]">Tax Identification (TIN)</span>
          <span className="font-mono text-[#0a4738]">0024981240</span>
        </div>
      </div>
    </div>
  );
}

