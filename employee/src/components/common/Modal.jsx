import React from 'react';
import { X } from 'lucide-react';

export default function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs select-none">
      <div className={`bg-white border border-[#dbebe3] rounded-2xl shadow-2xl w-full ${maxWidth} p-6 sm:p-7 max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between pb-3.5 border-b border-[#dbebe3] mb-4">
          <h3 className="text-base font-bold text-[#0a4738]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-[#879eab] hover:text-[#0a4738]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

