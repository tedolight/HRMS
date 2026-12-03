import { cn } from '@/utils/helpers/helpers';

function Table({ children, className, ...props }) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[#e2e8f0] bg-white">
      <table
        className={cn('w-full text-sm text-left', className)}
        {...props}
      >
        {children}
      </table>
    </div>
  );
}

function TableHeader({ children, className, ...props }) {
  return (
    <thead
      className={cn(
        'bg-[#f8fafb] border-b border-[#e2e8f0]',
        className
      )}
      {...props}
    >
      {children}
    </thead>
  );
}

function TableBody({ children, className, ...props }) {
  return (
    <tbody
      className={cn('divide-y divide-[#e2e8f0]', className)}
      {...props}
    >
      {children}
    </tbody>
  );
}

function TableRow({ children, className, onClick, ...props }) {
  return (
    <tr
      onClick={onClick}
      className={cn(
        'transition-colors duration-100',
        'hover:bg-[#e8f5f0]/30',
        onClick && 'cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </tr>
  );
}

function TableHead({ children, className, sortable, sorted, sortDirection, onSort, ...props }) {
  const handleSort = () => {
    if (sortable && onSort) onSort();
  };

  return (
    <th
      onClick={handleSort}
      className={cn(
        'px-4 py-3 text-xs font-semibold text-[#5a6b7d] uppercase tracking-wider whitespace-nowrap',
        sortable && 'cursor-pointer select-none hover:text-[#0d7c5f]',
        sorted && 'text-[#0d7c5f]',
        className
      )}
      {...props}
    >
      <div className="flex items-center gap-1.5">
        {children}
        {sortable && sorted && (
          <span className="text-[#0d7c5f]">
            {sortDirection === 'asc' ? '↑' : '↓'}
          </span>
        )}
      </div>
    </th>
  );
}

function TableCell({ children, className, ...props }) {
  return (
    <td
      className={cn(
        'px-4 py-3.5 text-sm text-[#1a2b3d] whitespace-nowrap',
        className
      )}
      {...props}
    >
      {children}
    </td>
  );
}

function TableEmpty({ children, colSpan = 1, className, ...props }) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className={cn(
          'px-4 py-12 text-center text-sm text-[#5a6b7d]',
          className
        )}
        {...props}
      >
        {children || 'No data available'}
      </td>
    </tr>
  );
}

Table.Header = TableHeader;
Table.Body = TableBody;
Table.Row = TableRow;
Table.Head = TableHead;
Table.Cell = TableCell;
Table.Empty = TableEmpty;

export default Table;
