import React from 'react';
import { Card } from '../common/Card';
import useAdminStore from '../../store';

export const HiringPipeline = ({ onSelectStage }) => {
  const applicants = useAdminStore((state) => state.applicants);

  const stages = [
    { key: 'new', label: 'Applied', color: 'from-sky-500 to-sky-600' },
    { key: 'screening', label: 'Screening', color: 'from-amber-500 to-amber-600' },
    { key: 'interview', label: 'Interview', color: 'from-indigo-500 to-indigo-600' },
    { key: 'offered', label: 'Offer Sent', color: 'from-emerald-500 to-emerald-600' },
    { key: 'hired', label: 'Hired', color: 'from-teal-600 to-emerald-700' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
      {stages.map((st) => {
        const count = applicants.filter((a) => a.stage === st.key).length;

        return (
          <Card
            key={st.key}
            onClick={() => onSelectStage?.(st.key)}
            className="p-4 cursor-pointer hover:shadow-md transition-all border border-slate-200"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block truncate">
              {st.label}
            </span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-black text-slate-900">{count}</span>
              <span className="text-[11px] text-primary font-medium">Candidates</span>
            </div>
            <div className={`mt-2 h-1 w-full rounded-full bg-gradient-to-r ${st.color}`} />
          </Card>
        );
      })}
    </div>
  );
};

export default HiringPipeline;
