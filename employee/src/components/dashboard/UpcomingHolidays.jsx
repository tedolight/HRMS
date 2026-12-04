import React from 'react';
import { Calendar } from 'lucide-react';

export default function UpcomingHolidays() {
  const holidays = [
    { date: 'Jan 07, 2027', name: 'Ethiopian Christmas (Genna)' },
    { date: 'Jan 19, 2027', name: 'Epiphany (Timket)' },
    { date: 'Mar 02, 2027', name: 'Adwa Victory Day' },
  ];

  return (
    <div className="bg-white border border-[#dbebe3] rounded-2xl p-5 shadow-sm">
      <h3 className="text-sm font-bold text-[#0a4738] mb-3 flex items-center gap-2">
        <Calendar className="w-4 h-4 text-[#0d6b52]" /> Upcoming Public Holidays
      </h3>
      <div className="space-y-2.5 text-xs">
        {holidays.map((h, i) => (
          <div key={i} className="flex justify-between items-center py-1.5 border-b border-[#f4faf7] last:border-none">
            <span className="font-semibold text-[#0a4738]">{h.name}</span>
            <span className="text-[11px] font-mono text-[#516d63]">{h.date}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

