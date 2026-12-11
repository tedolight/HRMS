import React from 'react';
import { Megaphone } from 'lucide-react';
import useEmployeeStore from '../../store';

export default function AnnouncementBanner() {
  const { announcements } = useEmployeeStore();

  return (
    <div className="bg-white border border-[#dbebe3] rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-[#0a4738] flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-[#0d6b52]" /> Department Announcements
        </h3>
        <span className="text-[11px] text-[#7c988e]">Hadiya Science Updates</span>
      </div>

      <div className="space-y-3.5">
        {announcements.map((ann) => (
          <div
            key={ann.id}
            className="p-4 rounded-xl bg-[#f8fbfc] border border-[#dbebe3] hover:border-[#c1e8df] transition-colors"
          >
            <div className="flex items-start justify-between gap-3 mb-1">
              <h4 className="text-xs font-bold text-[#0a4738]">{ann.title}</h4>
              <span className="text-[10px] font-medium text-[#879eab] whitespace-nowrap">{ann.date}</span>
            </div>
            <p className="text-xs text-[#516d63] leading-relaxed">{ann.content}</p>
            <span className="text-[10px] text-[#0d6b52] font-semibold mt-2 block">
              Posted by {ann.author}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

