import React, { useState, useEffect } from 'react';
import { Clock3, CheckCircle2 } from 'lucide-react';
import useEmployeeStore from '../../store';

export default function AttendanceCheckInCard() {
  const { todayStatus, todayCheckInTime, todayCheckOutTime, clockIn, clockOut } = useEmployeeStore();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <div className="bg-white border border-[#dbebe3] rounded-2xl p-5 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-bold text-[#516d63] uppercase tracking-wider flex items-center gap-1.5">
            <Clock3 className="w-3.5 h-3.5 text-[#0d6b52]" /> Daily Attendance
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#e6f7f1] text-[#0d6b52]">
            Shift: 08:00 - 17:00
          </span>
        </div>

        <div className="text-center py-4 bg-[#f8fbfc] rounded-xl border border-[#e8f1f5] mb-4">
          <p className="text-3xl font-extrabold text-[#0a4738] tracking-tight font-mono">{formattedTime}</p>
          <p className="text-[11px] text-[#7c988e] mt-1">Hadiya Science Local Time</p>
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between py-1.5 border-b border-[#f4faf7]">
            <span className="text-[#7c988e]">Status</span>
            <span className="font-semibold text-[#0a4738]">
              {todayStatus === 'PRESENT' ? 'Checked In' : todayStatus === 'CHECKED_OUT' ? 'Checked Out' : 'Not Clocked In'}
            </span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#f4faf7]">
            <span className="text-[#7c988e]">Check In</span>
            <span className="font-semibold text-[#0d6b52]">{todayCheckInTime || '—'}</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-[#7c988e]">Check Out</span>
            <span className="font-semibold text-[#516d63]">{todayCheckOutTime || '—'}</span>
          </div>
        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-[#f4faf7]">
        {todayStatus !== 'PRESENT' ? (
          <button
            type="button"
            onClick={clockIn}
            className="w-full py-2.5 rounded-lg bg-[#0d6b52] hover:bg-[#066756] text-white text-xs font-semibold shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Clock In Now</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={clockOut}
            className="w-full py-2.5 rounded-lg bg-[#b33450] hover:bg-[#99253d] text-white text-xs font-semibold shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Clock3 className="w-4 h-4" />
            <span>Clock Out</span>
          </button>
        )}
      </div>
    </div>
  );
}

