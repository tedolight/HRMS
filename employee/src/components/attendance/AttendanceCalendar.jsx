import React from 'react';
import { Calendar } from 'lucide-react';

export default function AttendanceCalendar() {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return (
    <div className="p-4 bg-white border border-[#dbebe3] rounded-2xl shadow-sm">
      <div className="flex items-center justify-between mb-3 text-xs font-bold text-[#0a4738]">
        <span className="flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-[#0d6b52]" /> Monthly Calendar View
        </span>
        <span className="text-[11px] text-[#7c988e]">November 2026</span>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
        {days.map((d) => (
          <div key={d} className="font-semibold text-[#879eab] py-1">{d}</div>
        ))}
        {Array.from({ length: 30 }, (_, i) => (
          <div
            key={i}
            className={`py-1.5 rounded-md font-mono ${
              i === 22 ? 'bg-[#0d6b52] text-white font-bold' : (i % 7 === 0 || i % 7 === 6) ? 'text-[#879eab] bg-[#f8fbfc]' : 'text-[#0a4738] hover:bg-[#e6f7f1]'
            }`}
          >
            {i + 1}
          </div>
        ))}
      </div>
    </div>
  );
}

