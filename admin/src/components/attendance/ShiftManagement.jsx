import React from 'react';
import { Card } from '../common/Card';
import { Clock } from 'lucide-react';

export const ShiftManagement = () => {
  const shifts = [
    { name: 'Standard Day Shift', time: '08:30 AM - 05:00 PM', days: 'Mon - Fri', personnel: 98 },
    { name: 'Health Clinic Early Shift', time: '07:00 AM - 03:30 PM', days: 'Mon - Sat', personnel: 26 },
    { name: 'Emergency Support Shift', time: '03:00 PM - 11:30 PM', days: 'Rotating', personnel: 14 },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {shifts.map((shift, i) => (
        <Card key={i} className="p-4 border border-slate-200">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 mb-2">
            <Clock className="w-4 h-4 text-primary" />
            <span>{shift.name}</span>
          </div>
          <p className="text-xs font-mono text-emerald-600 font-medium">{shift.time}</p>
          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100">
            <span>{shift.days}</span>
            <span className="font-bold text-slate-700">{shift.personnel} Assigned</span>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default ShiftManagement;
