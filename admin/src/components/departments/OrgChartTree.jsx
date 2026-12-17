import React from 'react';
import { ShieldCheck, ChevronDown, Users } from 'lucide-react';
import useAdminStore from '../../store';

export const OrgChartTree = () => {
  const departments = useAdminStore((state) => state.departments);
  const adminUser = useAdminStore((state) => state.adminUser);

  return (
    <div className="p-8 bg-slate-50 rounded-2xl border border-slate-200 overflow-x-auto custom-scrollbar flex flex-col items-center">
      {/* Root Node: Directorate / Executive Council */}
      <div className="flex flex-col items-center">
        <div className="px-6 py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg text-center min-w-[260px] border border-emerald-400/30">
          <div className="flex items-center justify-center gap-2 mb-1">
            <ShieldCheck className="w-5 h-5 text-emerald-200" />
            <span className="text-xs font-bold tracking-wider uppercase text-emerald-100">Executive Directorate</span>
          </div>
          <h3 className="text-base font-black text-white">{adminUser?.name || 'Dr. Michael Chen'}</h3>
          <p className="text-xs text-emerald-100 font-medium">{adminUser?.role === 'Super Admin' ? 'HR Admin' : (adminUser?.role || 'HR Admin')}</p>
        </div>

        {/* Stem down */}
        <div className="w-0.5 h-8 bg-slate-300" />

        {/* Horizontal Crossbar */}
        <div className="w-[85%] h-0.5 bg-slate-300" />
      </div>

      {/* Children Node Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 pt-4 w-full max-w-6xl">
        {departments.map((dept) => (
          <div key={dept.id} className="flex flex-col items-center">
            {/* Small stem from crossbar */}
            <div className="w-0.5 h-4 bg-slate-300 -mt-4 mb-2" />

            {/* Department Node Box */}
            <div className="w-full p-4 rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow text-center">
              <span className="inline-block px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-primary/10 text-primary mb-1.5">
                {dept.code}
              </span>
              <h4 className="text-xs font-bold text-slate-900 line-clamp-2 min-h-8">
                {dept.name}
              </h4>
              <p className="text-[11px] text-slate-500 mt-1 truncate">
                {dept.head || 'Team Leader Unassigned'}
              </p>
              <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-600">
                <Users className="w-3.5 h-3.5 text-primary" />
                <span>{dept.employeesCount || 0} Staff</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrgChartTree;
