import React from 'react';
import { Edit2, Trash2, Shield, Percent, Wallet, DollarSign } from 'lucide-react';
import { TextButton } from '../common/Button';
import { formatCurrency } from '../../utils/formatters/formatCurrency';

export default function DeductionsTable({
  deductions = [],
  locked = false,
  busy = false,
  onEdit,
  onToggle,
  onDelete,
}) {
  const getIcon = (item) => {
    if (item.type === 'incomeTax' || (item.name && item.name.toLowerCase().includes('tax'))) {
      return { Icon: Percent, tone: 'text-[#4b8397] bg-[#eaf2f7]' };
    }
    if (item.type === 'pension' || (item.name && item.name.toLowerCase().includes('pension'))) {
      return { Icon: Shield, tone: 'text-[#a36b0d] bg-[#fff5dd]' };
    }
    return { Icon: Wallet, tone: 'text-[#0b8972] bg-[#e3f5f0]' };
  };

  return (
    <div
      className="overflow-x-auto [scrollbar-width:thin] [scrollbar-color:#c5dbd6_#f5f9f9]"
      role="region"
      tabIndex={0}
      aria-label="Payroll deductions"
    >
      <table
        className="w-full border-collapse text-left text-xs min-w-[780px]"
        id="deductions-table"
      >
        <thead>
          <tr className="bg-[#f1fafc] text-[#5c768a] text-[11px] font-[650] border-b border-[#e6eff2]">
            <th scope="col" className="p-[13px_12px] pl-4 rounded-l-[5px]">Deduction Type</th>
            <th scope="col" className="p-[13px_12px]">Description</th>
            <th scope="col" className="p-[13px_12px]">Amount / Rate</th>
            <th scope="col" className="p-[13px_12px]">Applies To</th>
            <th scope="col" className="p-[13px_12px]">Status</th>
            <th scope="col" className="p-[13px_12px] pr-4 rounded-r-[5px]">Actions</th>
          </tr>
        </thead>
        <tbody>
          {deductions.map((item) => {
            const { Icon: DeductionIcon, tone } = getIcon(item);
            const isActive = item.active !== false;

            return (
              <tr
                key={item.id}
                className="hover:bg-[#f9fcfb] transition-colors border-b border-[#f0f4f6] last:border-b-0 text-[#466b82]"
              >
                <td className="p-[16px_12px] pl-4 align-middle">
                  <span className="flex items-center gap-2.5 min-w-[120px]">
                    <span className={`inline-flex items-center justify-center shrink-0 rounded-full w-[35px] h-[35px] ${tone}`}>
                      <DeductionIcon size={17} />
                    </span>
                    <strong className="text-xs text-[#092a32] font-semibold">
                      {item.name}
                    </strong>
                  </span>
                </td>
                <td className="p-[16px_12px] align-middle text-xs">
                  {item.description || 'Statutory civil deduction'}
                </td>
                <td className="p-[16px_12px] align-middle text-xs">
                  {item.kind === 'automatic'
                    ? 'Payroll calculation'
                    : item.kind === 'percent'
                    ? `${item.value}% of gross salary`
                    : formatCurrency(item.value || item.amount || 0)}
                </td>
                <td className="p-[16px_12px] align-middle text-xs">
                  {item.appliesTo === 'all' || !item.employeeIds?.length
                    ? 'All employees'
                    : `${item.employeeIds.length} selected employees`}
                </td>
                <td className="p-[16px_12px] align-middle">
                  <span
                    className={`inline-block text-[10px] font-semibold rounded-[30px] px-2.5 py-1 whitespace-nowrap tracking-[0.05px] ${
                      isActive ? 'bg-[#c9fae9] text-[#087b67]' : 'bg-[#edf1f3] text-[#6f818d]'
                    }`}
                  >
                    {isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="p-[16px_12px] pr-4 align-middle">
                  <div className="flex items-center flex-wrap gap-2.5 min-w-[190px]">
                    <TextButton
                      type="button"
                      disabled={locked || busy}
                      onClick={() => onEdit?.(item)}
                      className="flex items-center gap-1 text-[11px]"
                    >
                      <Edit2 size={13} />
                      Edit
                    </TextButton>
                    <TextButton
                      type="button"
                      disabled={locked || busy}
                      onClick={() => onDelete?.(item)}
                      className="flex items-center gap-1 text-[11px] text-[#ba3b53] hover:text-[#972b40]"
                    >
                      <Trash2 size={13} />
                      Delete
                    </TextButton>
                    <TextButton
                      type="button"
                      disabled={locked || busy}
                      onClick={() => onToggle?.(item)}
                      className="text-[11px] text-[#466b82]"
                    >
                      {isActive ? 'Deactivate' : 'Reactivate'}
                    </TextButton>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export { DeductionsTable };
