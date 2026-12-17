import React from 'react';
import { Home, ChevronRight } from 'lucide-react';

const pathNames = {
  '': 'Dashboard',
  'employees': 'Workforce Management',
  'departments': 'Departments & Organization',
  'attendance': 'Attendance Records',
  'leave': 'Leave & Time Off',
  'payroll': 'Payroll & Compensation',
  'recruitment': 'Recruitment & Job Openings',
  'notifications': 'System Notifications',
  'settings': 'System Settings',
  'profile': 'My Account',
};

export const Breadcrumbs = ({ currentPath = '/', onNavigate }) => {
  const cleanPath = (currentPath || '/').replace(/^#\/?/, '').replace(/^\//, '');
  const segments = cleanPath ? cleanPath.split('/').filter(Boolean) : [];

  return (
    <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-6 font-medium" aria-label="Breadcrumb">
      <button
        onClick={() => onNavigate?.('/')}
        className="flex items-center gap-1 hover:text-primary transition-colors text-slate-600"
      >
        <Home className="w-3.5 h-3.5" />
        <span>Admin</span>
      </button>

      {segments.map((segment, index) => {
        const isLast = index === segments.length - 1;
        const subPath = '/' + segments.slice(0, index + 1).join('/');
        const label = pathNames[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);

        return (
          <React.Fragment key={subPath}>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            {isLast ? (
              <span className="font-semibold text-slate-900">{label}</span>
            ) : (
              <button
                onClick={() => onNavigate?.(subPath)}
                className="hover:text-primary transition-colors"
              >
                {label}
              </button>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumbs;
