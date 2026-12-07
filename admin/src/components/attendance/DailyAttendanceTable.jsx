
export default function DailyAttendanceTable({ rows = [], onMarkAttendance = null, savingEmployeeId = '' }) {
  const getStatusBadge = (status) => {
    const s = (status || 'No data').toLowerCase();
    if (s.includes('present')) {
      return 'bg-[#e0f7ec] text-[#08704c]';
    }
    if (s.includes('late')) {
      return 'bg-[#fff2d9] text-[#895b16]';
    }
    if (s.includes('absent')) {
      return 'bg-[#fdeaf0] text-[#a73955]';
    }
    if (s.includes('leave')) {
      return 'bg-[#efeafb] text-[#69539b]';
    }
    return 'bg-[#edf2f5] text-[#536978]';
  };

  const getVerificationBadge = (v) => {
    if (v === 'Verified') return 'text-[#08704c] font-semibold';
    if (v === 'Unverified') return 'text-[#a73955] font-semibold';
    return 'text-[#628097]';
  };

  return (
    <div className="overflow-x-auto border border-[#edf3f6] rounded-lg">
      <table className="w-full text-left text-xs border-collapse min-w-[950px]">
        <thead>
          <tr className="bg-[#f6f9fb] text-[#5c768a] text-[9.5px] uppercase tracking-wider font-bold border-b border-[#e6eff2]">
            <th className="py-3 px-3.5">Employee / Role</th>
            <th className="py-3 px-3.5">Department</th>
            <th className="py-3 px-3.5">Check-In</th>
            <th className="py-3 px-3.5">Check-Out</th>
            <th className="py-3 px-3.5">Attendance</th>
            <th className="py-3 px-3.5">IP Address</th>
            <th className="py-3 px-3.5">IP Verification</th>
            {onMarkAttendance && <th className="py-3 px-3.5 text-right">Attendance Control</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#edf3f6]">
          {rows.map((row) => (
            <tr key={row.id} className="hover:bg-[#f9fcfb] transition-colors">
              {/* Employee */}
              <td className="py-3.5 px-3.5 align-middle">
                <div className="flex flex-col items-start gap-1">
                  <strong className="text-xs font-bold text-[#092a32]">
                    {row.name}
                  </strong>
                  <span className="font-mono text-[10px] text-[#547082] font-semibold">
                    {row.id}
                  </span>
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${
                      row.isHead
                        ? 'bg-[#e0f5ef] text-[#087565]'
                        : 'text-[#628097] bg-[#f0f4f6]'
                    }`}
                  >
                    {row.isHead ? 'Head of Department' : 'Employee'}
                  </span>
                </div>
              </td>

              {/* Department */}
              <td className="py-3.5 px-3.5 align-middle">
                <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-medium bg-[#e2f7f0] text-[#187568]">
                  {row.department}
                </span>
              </td>

              {/* Check-In */}
              <td className="py-3.5 px-3.5 align-middle">
                {row.checkIn ? (
                  <time className="font-semibold text-xs text-[#092a32]">
                    {row.checkIn}
                  </time>
                ) : (
                  <span className="text-[#8ea4b2]">—</span>
                )}
                {row.lateMinutes ? (
                  <span className="block text-[10px] text-[#895b16] mt-0.5">
                    +{row.lateMinutes} mins late
                  </span>
                ) : null}
              </td>

              {/* Check-Out */}
              <td className="py-3.5 px-3.5 align-middle">
                {row.checkOut ? (
                  <time className="font-semibold text-xs text-[#092a32]">
                    {row.checkOut}
                  </time>
                ) : row.checkIn ? (
                  <span className="text-[10px] text-[#8ea4b2]">Not recorded</span>
                ) : (
                  <span className="text-[#8ea4b2]">—</span>
                )}
              </td>

              {/* Attendance Status */}
              <td className="py-3.5 px-3.5 align-middle">
                <span
                  className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-bold ${getStatusBadge(
                    row.attendanceStatus
                  )}`}
                >
                  {row.attendanceStatus}
                </span>
              </td>

              {/* IP Address */}
              <td className="py-3.5 px-3.5 align-middle text-[10px] text-[#628097] space-y-0.5">
                <div>
                  <span className="text-[#8ea4b2] mr-1.5">In:</span>
                  <code className="font-mono">{row.checkInIp || '—'}</code>
                </div>
                <div>
                  <span className="text-[#8ea4b2] mr-1.5">Out:</span>
                  <code className="font-mono">{row.checkOutIp || '—'}</code>
                </div>
              </td>

              {/* IP Verification */}
              <td className="py-3.5 px-3.5 align-middle text-[10px] space-y-0.5">
                <div>
                  <span className="text-[#8ea4b2] mr-1.5">In:</span>
                  <span className={getVerificationBadge(row.checkInVerification)}>
                    {row.checkInVerification || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-[#8ea4b2] mr-1.5">Out:</span>
                  <span className={getVerificationBadge(row.checkOutVerification)}>
                    {row.checkOutVerification || '—'}
                  </span>
                </div>
              </td>

              {onMarkAttendance && (
                <td className="py-3.5 px-3.5 align-middle text-right">
                  {row.isHead || !row.hasDepartmentHead ? (
                    <div className="inline-flex flex-wrap justify-end gap-1">
                      {['Present', 'Late', 'Absent', 'On Leave'].map((statusOpt) => (
                        <button
                          key={statusOpt}
                          type="button"
                          disabled={savingEmployeeId === String(row.id)}
                          onClick={() => onMarkAttendance(row, statusOpt)}
                          className="px-2 py-1 rounded text-[10px] font-semibold border border-[#d6e4e8] bg-white text-[#092a32] hover:border-[#087f6d] hover:text-[#087f6d] disabled:opacity-50 cursor-pointer"
                        >
                          {statusOpt}
                        </button>
                      ))}
                      <button
                        type="button"
                        disabled={savingEmployeeId === String(row.id)}
                        onClick={() => onMarkAttendance(row, 'EDIT')}
                        className="px-2 py-1 rounded text-[10px] font-semibold bg-[#087f6d] text-white hover:bg-[#066756] disabled:opacity-50 cursor-pointer"
                      >
                        Time
                      </button>
                    </div>
                  ) : (
                    <span className="inline-block px-2 py-1 rounded bg-[#f0f4f6] text-[#628097] text-[10px] font-medium">
                      Managed by Dept Head
                    </span>
                  )}
                </td>
              )}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={onMarkAttendance ? 8 : 7} className="py-12 text-center text-[#628097]">
                No attendance records found for this date.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
