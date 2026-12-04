import React from 'react';
import { cn } from '../../utils/helpers/helpers';

export const Table = ({
  headers = [],
  children,
  emptyMessage = 'No records found',
  isEmpty = false,
  className,
}) => {
  return (
    <div className={cn('w-full overflow-hidden rounded-xl border border-[#e3eef2] bg-white shadow-2xs', className)}>
      <div className="w-full overflow-x-auto custom-scrollbar">
        <table className="w-full text-left border-collapse">
          {headers.length > 0 && (
            <thead>
              <tr className="border-b border-[#e3eef2] bg-[#f8fafb] text-[11px] uppercase font-bold text-[#628097] tracking-wider">
                {headers.map((header, index) => (
                  <th key={index} className="px-5 py-3">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody className="divide-y divide-[#edf3f6] text-[12.5px] text-[#092a32]">
            {isEmpty ? (
              <tr>
                <td colSpan={headers.length || 1} className="px-6 py-10 text-center text-[#8ea4b2] font-medium">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              children
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const TableRow = ({ children, className, onClick, isSelected = false }) => (
  <tr
    onClick={onClick}
    className={cn(
      'transition-colors duration-150',
      onClick ? 'cursor-pointer hover:bg-[#f7fcfa]' : 'hover:bg-[#fcfdfd]',
      isSelected && 'bg-[#eaf6f1]',
      className
    )}
  >
    {children}
  </tr>
);

export const TableCell = ({ children, className }) => (
  <td className={cn('px-5 py-3.5 align-middle whitespace-nowrap', className)}>
    {children}
  </td>
);

export default Table;
