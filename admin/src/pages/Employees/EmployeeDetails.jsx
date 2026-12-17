import React from 'react';
import { PageContainer, PageItem } from '../../components/common/PageTransition';
import Badge from '../../components/common/Badge';
import { formatCurrency } from '../../utils/formatters/formatCurrency';
import { formatDate } from '../../utils/formatters/formatDate';
import { Mail, Phone, Building2, Calendar, Award, ShieldAlert } from 'lucide-react';

export const EmployeeDetails = ({ employee, onClose }) => {
  if (!employee) return null;

  return (
    <PageContainer className="space-y-6">
      {/* Top Banner Profile */}
      <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
        <img
          src={employee.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
          alt={`${employee.firstName} ${employee.lastName}`}
          className="w-16 h-16 rounded-full object-cover ring-2 ring-primary/30"
        />
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">
              {employee.firstName} {employee.lastName}
            </h3>
            <Badge variant="success">{employee.status}</Badge>
          </div>
          <p className="text-xs text-primary font-semibold mt-0.5">{employee.designation}</p>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-3">
            <span>ID: {employee.id}</span>
            <span>&bull;</span>
            <span>Grade: {employee.grade || 'Standard'}</span>
          </div>
        </div>
      </div>

      {/* Grid of Attributes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="p-3.5 rounded-xl border border-slate-100 bg-white space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Department Placement</span>
          <div className="flex items-center gap-2 font-medium text-slate-700">
            <Building2 className="w-4 h-4 text-primary" />
            <span>{employee.department}</span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-100 bg-white space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Official Joining Date</span>
          <div className="flex items-center gap-2 font-medium text-slate-700">
            <Calendar className="w-4 h-4 text-primary" />
            <span>{formatDate(employee.joinDate)}</span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-100 bg-white space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Official Email</span>
          <div className="flex items-center gap-2 font-medium text-slate-700">
            <Mail className="w-4 h-4 text-primary" />
            <span>{employee.email}</span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-100 bg-white space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Phone Contact</span>
          <div className="flex items-center gap-2 font-medium text-slate-700">
            <Phone className="w-4 h-4 text-primary" />
            <span>{employee.phone}</span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-100 bg-white space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Base Monthly Compensation</span>
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <Award className="w-4 h-4 text-primary" />
            <span>{formatCurrency(employee.salary)}</span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-100 bg-white space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Employment Classification</span>
          <div className="flex items-center gap-2 font-medium text-slate-700 capitalize">
            <span>{employee.employmentType?.replace('_', ' ') || 'Full Time'}</span>
          </div>
        </div>
      </div>

      {/* Emergency Contact */}
      {employee.emergencyContact && (
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700 mb-2">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            <span>Designated Emergency Contact</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px]">Name</span>
              <span className="font-semibold text-slate-800">{employee.emergencyContact.name || 'Not provided'}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Relationship</span>
              <span className="font-semibold text-slate-800">{employee.emergencyContact.relation || 'Not provided'}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Telephone</span>
              <span className="font-semibold text-slate-800">{employee.emergencyContact.phone || 'Not provided'}</span>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  );
};

export default EmployeeDetails;
