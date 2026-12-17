import React from 'react';

export default function Table({ headers = [], children, className = '' }) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full text-left text-xs">
        <thead className="bg-[#f8fbfc] border-b border-[#dbebe3] text-[#516d63] font-semibold">
          <tr>
            {headers.map((h, i) => (
              <th key={i} className="py-3 px-4">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#f4faf7]">
          {children}
        </tbody>
      </table>
    </div>
  );
}

