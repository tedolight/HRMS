import React from 'react';
import { ATTENDANCE_STATUS_LABELS } from '../../utils/validation/attendanceSchemas.js';
import { formatAttendanceDate, formatTime } from '../../utils/formatters/attendanceTime.js';

export default function TeamAttendanceTable({
  records = [],
  employees = [],
  timeZone = 'Africa/Addis_Ababa',
}) {
  const members = new Map(employees.map((e) => [String(e.id), e]));

  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Team attendance table">
      <table className="w-full min-w-[850px] border-collapse text-left text-[12px]">
        <caption className="sr-only">Saved attendance for employees in your department</caption>
        <thead>
          <tr className="bg-[#f6f9fb] text-[10px] uppercase tracking-wide text-[#7c988e]">
            <th scope="col" className="p-4">Employee</th>
            <th scope="col" className="p-4">Work date</th>
            <th scope="col" className="p-4">Check-in</th>
            <th scope="col" className="p-4">Check-out</th>
            <th scope="col" className="p-4">Status</th>
            <th scope="col" className="p-4">IP verification</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => {
            const member = members.get(String(record.employeeId));
            return (
              <tr key={record.id} className="border-t border-[#edf2f3] hover:bg-[#f9fcfb]">
                <td className="p-4">
                  <strong className="block text-[#0a4738]">
                    {member?.fullName || record.employeeId}
                  </strong>
                  <small className="text-[11px] text-[#7c988e]">
                    {member?.serialNumber || record.employeeId}
                  </small>
                </td>
                <td className="p-4 text-[#516d63]">{formatAttendanceDate(record.date)}</td>
                <td className="p-4 text-[#516d63]">
                  {record.checkIn ? formatTime(record.checkIn, timeZone) : '—'}
                </td>
                <td className="p-4 text-[#516d63]">
                  {record.checkOut ? formatTime(record.checkOut, timeZone) : '—'}
                </td>
                <td className="p-4">
                  <span
                    className={`inline-flex rounded-md px-2 py-1 text-[10px] font-semibold ${
                      record.status === 'ABSENT'
                        ? 'bg-[#fff0f3] text-[#b42344]'
                        : record.status === 'LATE'
                          ? 'bg-[#fff7e8] text-[#805f23]'
                          : 'bg-[#e3f5f0] text-[#0d6b52]'
                    }`}
                  >
                    {ATTENDANCE_STATUS_LABELS[record.status] || record.status}
                  </span>
                </td>
                <td className="p-4 text-[11px] text-[#516d63]">
                  In: {record.checkInVerification || 'Not recorded'}
                  <br />
                  Out: {record.checkOutVerification || 'Not recorded'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!records.length && (
        <p className="p-6 text-[13px] text-[#7c988e]">
          No saved attendance matches these filters. A missing record is not an absence.
        </p>
      )}
    </div>
  );
}
