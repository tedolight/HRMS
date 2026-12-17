import React from 'react';
import { Building2, Users, DollarSign, MapPin, Eye, Edit2, Trash2 } from 'lucide-react';
import { Card } from '../common/Card';
import Badge from '../common/Badge';
import { formatCurrency } from '../../utils/formatters/formatCurrency';

export const DepartmentCard = ({ dept, onEdit, onDelete }) => {
  return (
    <Card className="p-5 flex flex-col justify-between hover:shadow-lg transition-all border border-slate-200">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
            <Building2 className="w-5 h-5" />
          </div>
          <span className="text-xs font-mono font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
            {dept.code}
          </span>
        </div>

        <div className="mt-3">
          <h4 className="text-sm font-bold text-slate-900 leading-tight">
            {dept.name}
          </h4>
          <p className="text-xs text-slate-500 mt-1">
            Team Leader: <span className="font-semibold text-slate-700">{dept.head || 'Unassigned'}</span>
          </p>
        </div>

        <div className="mt-4 space-y-2 text-xs border-t border-slate-100 pt-3">
          <div className="flex items-center justify-between text-slate-600">
            <span className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <span>Team Members:</span>
            </span>
            <span className="font-bold text-slate-900">{dept.employeesCount || 0}</span>
          </div>

          <div className="flex items-center justify-between text-slate-600">
            <span className="flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-slate-400" />
              <span>Annual Allocation:</span>
            </span>
            <span className="font-bold text-slate-900">{formatCurrency(dept.budget)}</span>
          </div>

          <div className="flex items-center gap-1.5 text-slate-500 text-[11px] pt-1">
            <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
            <span className="truncate">{dept.location || 'Central Building'}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-1.5">
        {onEdit && (
          <button
            onClick={() => onEdit(dept)}
            className="p-1.5 text-slate-400 hover:text-primary rounded-lg hover:bg-slate-100 transition-colors"
            title="Edit Department"
          >
            <Edit2 className="w-4 h-4" />
          </button>
        )}
        {onDelete && (
          <button
            onClick={() => onDelete(dept)}
            className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100 transition-colors"
            title="Delete Department"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </Card>
  );
};

export default DepartmentCard;
