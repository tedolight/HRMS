import React from 'react';

export function Card({ as: Tag = 'div', className = '', children, ...props }) {
  return (
    <Tag
      className={`bg-white border border-[#dbebe3] rounded-2xl shadow-xs transition-all duration-200 hover:shadow-md hover:border-[#b9ddd1] ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function CardHeader({ children, className = '', ...props }) {
  return (
    <div
      className={`flex items-center justify-between gap-3 pb-3.5 border-b border-[#edf5f1] mb-4 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '', ...props }) {
  return (
    <h3
      className={`text-base font-bold text-[#0a4738] ${className}`}
      {...props}
    >
      {children}
    </h3>
  );
}

export default Card;
