import React from 'react';

export default function Tabs({ tabs = [], activeTab, onChange }) {
  return (
    <div className="flex items-center gap-2 border-b border-[#dbebe3] text-xs font-semibold">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange?.(tab.id)}
            className={`py-2.5 px-4 border-b-2 transition-colors cursor-pointer ${
              isActive
                ? 'border-[#0d6b52] text-[#0d6b52]'
                : 'border-transparent text-[#7c988e] hover:text-[#0a4738]'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

