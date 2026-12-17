import React from 'react';
import { CalendarCheck2, Clock, AlertTriangle, Clock3 } from 'lucide-react';
import useEmployeeStore from '../../store';

export default function AttendanceStats() {
  const { attendanceStats } = useEmployeeStore();

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white border border-[#dbebe3] rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between text-xs text-[#516d63] mb-2 font-semibold">
          <span>Days Present</span>
          <div className="w-7 h-7 rounded-lg bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center">
            <CalendarCheck2 className="w-4 h-4" />
          </div>
        </div>
        <span className="text-2xl sm:text-3xl font-bold text-[#0a4738]">
          {attendanceStats.daysPresent}
        </span>
        <span className="text-[11px] text-[#7c988e] block mt-1">This month</span>
      </div>

      <div className="bg-white border border-[#dbebe3] rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between text-xs text-[#516d63] mb-2 font-semibold">
          <span>Late Arrivals</span>
          <div className="w-7 h-7 rounded-lg bg-[#fff5dd] text-[#a36b0d] flex items-center justify-center">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <span className="text-2xl sm:text-3xl font-bold text-[#a36b0d]">
          {attendanceStats.daysLate}
        </span>
        <span className="text-[11px] text-[#7c988e] block mt-1">Within grace period</span>
      </div>

      <div className="bg-white border border-[#dbebe3] rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between text-xs text-[#516d63] mb-2 font-semibold">
          <span>Absences</span>
          <div className="w-7 h-7 rounded-lg bg-[#fee2e2] text-[#b91c1c] flex items-center justify-center">
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>
        <span className="text-2xl sm:text-3xl font-bold text-[#0a4738]">
          {attendanceStats.daysAbsent}
        </span>
        <span className="text-[11px] text-[#7c988e] block mt-1">Unexcused</span>
      </div>

      <div className="bg-white border border-[#dbebe3] rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between text-xs text-[#516d63] mb-2 font-semibold">
          <span>Total Logged Hours</span>
          <div className="w-7 h-7 rounded-lg bg-[#eaf2f7] text-[#4b8397] flex items-center justify-center">
            <Clock3 className="w-4 h-4" />
          </div>
        </div>
        <span className="text-2xl sm:text-3xl font-bold text-[#0a4738]">
          {attendanceStats.totalHours} hrs
        </span>
        <span className="text-[11px] text-[#7c988e] block mt-1">Avg 8.8 hrs / day</span>
      </div>
    </div>
  );
}

