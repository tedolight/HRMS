import { Check, X, Eye } from 'lucide-react';
import Button from '../common/Button';
import LeaveBalanceCard from './LeaveBalanceCard';

export default function LeaveRequestsTable({
  rows = [],
  onAction,
  onEdit,
  maxBalance = 90,
}) {
  const formatDateLabel = (dateStr) => {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="overflow-x-auto" id="leave-requests-table">
      <table className="w-full text-left text-xs border-collapse min-w-[950px]">
        <thead>
          <tr className="border-b border-[#e6eff2] text-[9.5px] font-bold tracking-wider text-[#5c768a] uppercase bg-[#f6f9fb]">
            <th className="py-3.5 px-3 rounded-l-md w-[15%]">EMPLOYEE</th>
            <th className="py-3.5 px-3 w-[16%]">DEPARTMENT</th>
            <th className="py-3.5 px-3 w-[14%]">LEAVE WINDOW</th>
            <th className="py-3.5 px-3 w-[10%]">DAYS REQUESTED</th>
            <th className="py-3.5 px-3 w-[18%] bg-[#eaf5f1] text-[#245e51]">
              REMAINING DAYS BALANCE
            </th>
            <th className="py-3.5 px-3 w-[12%]">REASON</th>
            <th className="py-3.5 px-3 w-[8%]">STATUS</th>
            <th className="py-3.5 px-3 rounded-r-md text-right w-[11%]">HR ACTION</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#f0f4f6]">
          {rows.map((row) => {
            const statusUpper = (row.status || 'PENDING').toUpperCase();
            const isHead =
              row.isDepartmentHead ||
              row.employeeRole === 'DEPARTMENT_HEAD' ||
              row.portalRole === 'Head of Department';
            const handledByHead = !isHead && row.hasDepartmentHead;
            return (
              <tr key={row.id} className="hover:bg-[#f9fcfb] transition-colors">
                {/* Employee */}
                <td className="py-4 px-3 align-middle">
                  <strong className="block text-[12.5px] font-bold text-[#092a32]">
                    {row.name || row.employeeName}
                  </strong>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <small className="font-mono text-[10px] text-[#547082]">
                      {row.employeeId}
                    </small>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${
                        isHead
                          ? 'bg-[#e0f5ef] text-[#087565]'
                          : 'bg-[#f0f4f6] text-[#628097]'
                      }`}
                    >
                      {isHead ? 'Dept Head' : 'Employee'}
                    </span>
                  </div>
                </td>

                {/* Department */}
                <td className="py-4 px-3 text-[#466b82] align-middle font-normal">
                  {row.department}
                </td>

                {/* Leave Window */}
                <td className="py-4 px-3 align-middle">
                  <div className="font-semibold text-[#092a32] text-[11px]">
                    {formatDateLabel(row.startDate)}
                  </div>
                  <small className="text-[#628097] text-[10px] block mt-0.5">
                    to {formatDateLabel(row.endDate)}
                  </small>
                </td>

                {/* Days Requested */}
                <td className="py-4 px-3 align-middle">
                  <strong className="text-[14px] font-bold text-[#092a32]">
                    {row.daysRequested} {row.daysRequested === 1 ? 'day' : 'days'}
                  </strong>
                </td>

                {/* Remaining Days Balance */}
                <td className="py-4 px-3 align-middle bg-[#f7fcfa]">
                  <LeaveBalanceCard balance={row.balance} maxBalance={maxBalance} />
                </td>

                {/* Reason */}
                <td className="py-4 px-3 text-[#466b82] text-[11px] align-middle">
                  {row.reason || 'No reason provided'}
                </td>

                {/* Status */}
                <td className="py-4 px-3 align-middle">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[9.5px] font-bold whitespace-nowrap ${
                      statusUpper === 'APPROVED'
                        ? 'bg-[#daf9e6] text-[#08763d]'
                        : statusUpper === 'REJECTED'
                        ? 'bg-[#ffe3e8] text-[#b4213e]'
                        : 'bg-[#fff1d7] text-[#916008]'
                    }`}
                  >
                    {statusUpper}
                  </span>
                </td>

                {/* Actions */}
                <td className="py-4 px-3 align-middle text-right">
                  {handledByHead ? (
                    <span
                      className="inline-block px-2 py-1 rounded bg-[#f0f4f6] text-[#628097] text-[10px] font-medium"
                      title="Regular employee leave requests are approved by their Department Head"
                    >
                      Dept Head Approval
                    </span>
                  ) : statusUpper === 'PENDING' ? (
                    <div className="flex flex-col items-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onAction && onAction(row.id, 'APPROVED')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#087f6d] text-white text-[10.5px] font-semibold hover:bg-[#066756] transition-colors"
                      >
                        <Check className="w-3 h-3" />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onAction && onAction(row.id, 'REJECTED')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] border border-[#f0cbd4] bg-white text-[#b4213e] text-[10.5px] font-semibold hover:bg-[#fff0f3] transition-colors"
                      >
                        <X className="w-3 h-3" />
                        <span>Reject</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit && onEdit(row)}
                        className="text-[10px] text-[#466b82] hover:text-[#087f6d] hover:underline"
                      >
                        Edit
                      </button>
                    </div>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onAction && onAction(row.id, 'PENDING')}
                      className="inline-flex items-center gap-1.5 text-xs"
                      title="Manage leave request"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#466b82]" />
                      <span>Manage</span>
                    </Button>
                  )}
                </td>
              </tr>
            );
          })}
          {rows.length === 0 && (
            <tr>
              <td colSpan={8} className="py-12 text-center text-[#628097]">
                No leave requests found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
