import React from 'react';
import Card from '../common/Card';
import { Clock } from 'lucide-react';

export default function DepartmentRecentChanges({ changes = [] }) {
  return (
    <Card className="p-4 sm:p-5 flex flex-col justify-between">
      <div>
        <h2 className="flex items-center gap-2 text-xs font-bold text-[#092a32] mb-3">
          <Clock className="w-4 h-4 text-[#087f6d]" />
          <span>Recent Changes</span>
        </h2>

        {changes && changes.length > 0 ? (
          <ol className="space-y-3 list-none p-0 mt-2">
            {changes.map((change) => (
              <li key={change.id} className="flex gap-2.5 text-xs leading-normal">
                <span className="w-7 h-7 rounded-full bg-[#e3f5f0] text-[#0b8972] flex items-center justify-center shrink-0">
                  <Clock className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="block text-[11px] font-semibold text-[#092a32] truncate">
                      {change.title}
                    </strong>
                    {change.timestamp && (
                      <span className="text-[9.5px] text-[#8ea4b2] shrink-0">
                        {new Date(change.timestamp).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-[#628097] mt-0.5">{change.description}</p>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-7 px-2">
            <span className="w-11 h-11 rounded-full bg-[#e3f5f0] text-[#0b8972] flex items-center justify-center mb-3">
              <Clock className="w-5 h-5" />
            </span>
            <strong className="text-xs font-bold text-[#092a32] mb-1">
              No changes this session
            </strong>
            <p className="text-[10.5px] leading-relaxed text-[#628097] max-w-[220px]">
              Department updates and staff moves will appear here.
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}
