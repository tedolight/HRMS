import React from 'react';
import { Mail, Phone, Building2, Eye, MoreVertical } from 'lucide-react';
import { Card } from '../common/Card';
import Badge from '../common/Badge';
import { formatCurrency } from '../../utils/formatters/formatCurrency';

export const EmployeeCard = ({ employee, onViewDetails }) => {
  return (
    <Card className="p-5 flex flex-col justify-between hover:shadow-lg transition-all border border-slate-200">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={employee.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
              alt={`${employee.firstName} ${employee.lastName}`}
              className="w-12 h-12 rounded-full object-cover ring-2 ring-primary/20"
            />
            <div>
              <h4 className="text-sm font-bold text-slate-900 leading-tight">
                {employee.firstName} {employee.lastName}
              </h4>
              <p className="text-xs text-primary font-medium mt-0.5">{employee.designation}</p>
              <span className="text-[10px] text-slate-400 font-mono">{employee.id}</span>
            </div>
          </div>
          <Badge
            variant={
              employee.status === 'active'
                ? 'success'
                : employee.status === 'on_leave'
                ? 'warning'
                : employee.status === 'probation'
                ? 'info'
                : 'default'
            }
          >
            {employee.status}
          </Badge>
        </div>

        <div className="mt-4 space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-2 truncate">
            <Building2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span className="truncate">{employee.department}</span>
          </div>
          <div className="flex items-center gap-2 truncate">
            <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span className="truncate">{employee.email}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span>{employee.phone}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
        <div>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Gross Salary</span>
          <span className="text-xs font-bold text-slate-900">
            {formatCurrency(employee.salary)}
          </span>
        </div>
        <button
          onClick={() => onViewDetails(employee)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-primary hover:text-white transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Details</span>
        </button>
      </div>
    </Card>
  );
};

export default EmployeeCard;
