import React from 'react';
import { PhoneCall } from 'lucide-react';

export default function EmergencyContactCard() {
  return (
    <div className="bg-white border border-[#dbebe3] rounded-2xl p-6 shadow-sm space-y-4">
      <div className="flex items-center gap-2 pb-3 border-b border-[#f4faf7]">
        <PhoneCall className="w-4 h-4 text-[#0d6b52]" />
        <h3 className="text-xs font-bold text-[#0a4738] uppercase tracking-wider">
          Emergency Contact
        </h3>
      </div>

      <div className="space-y-3 text-xs">
        <div>
          <span className="text-[#7c988e] block text-[11px]">Contact Person</span>
          <span className="font-semibold text-[#0a4738]">Tadesse Kifle</span>
        </div>
        <div>
          <span className="text-[#7c988e] block text-[11px]">Relationship</span>
          <span className="font-semibold text-[#0a4738]">Brother</span>
        </div>
        <div>
          <span className="text-[#7c988e] block text-[11px]">Primary Phone</span>
          <span className="font-semibold text-[#0a4738]">+251 91 234 5678</span>
        </div>
        <div>
          <span className="text-[#7c988e] block text-[11px]">City / Region</span>
          <span className="font-semibold text-[#0a4738]">Hosanna, Hadiya Zone</span>
        </div>
      </div>
    </div>
  );
}

