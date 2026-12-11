import React from 'react';

export default function Card({ title, subtitle, children, className = '', headerAction }) {
  return (
    <div className={`bg-white border border-[#dbebe3] rounded-2xl p-6 shadow-sm ${className}`}>
      {(title || subtitle || headerAction) && (
        <div className="flex items-center justify-between pb-4 border-b border-[#dbebe3] mb-5">
          <div>
            {title && <h3 className="text-sm font-bold text-[#0a4738]">{title}</h3>}
            {subtitle && <p className="text-xs text-[#7c988e] mt-0.5">{subtitle}</p>}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

