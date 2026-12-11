import React from 'react';

const metaMap = {
  '/': { title: 'Dashboard', subtitle: 'Welcome to your employee self-service portal' },
  '/profile': { title: 'My Profile', subtitle: 'View personnel and employment records' },
  '/profile/security': { title: 'Change Password', subtitle: 'Account credentials and security' },
  '/attendance': { title: 'Attendance', subtitle: 'Daily check-in logs and work hours' },
  '/payroll': { title: 'My Payroll', subtitle: 'Monthly salary records and payslips' },
  '/leave': { title: 'My Leave', subtitle: 'Leave balances and time-off applications' },
  '/leave/request': { title: 'Apply Leave', subtitle: 'Submit a new leave request' },
  '/career': { title: 'Career Milestones', subtitle: 'Promotions, step increments, and service history' },
  '/rewards': { title: 'Rewards & Recognition', subtitle: 'Department awards and honors' },
  '/reports': { title: 'Submit Report', subtitle: 'File operational and activity reports' },
  '/reports/history': { title: 'Report History', subtitle: 'Review past submitted reports' },
  '/notifications': { title: 'Notifications', subtitle: 'Department messages and updates' },
};

export const Breadcrumbs = ({ activePath = '/' }) => {
  const meta = metaMap[activePath] || {
    title: 'Employee Portal',
    subtitle: 'Hadiya Zone Science & IT Department',
  };

  return (
    <div>
      <h1 className="text-[17px] font-bold text-[#0a4738] tracking-tight leading-tight">
        {meta.title}
      </h1>
      <p className="text-[12px] text-[#7c988e] hidden sm:block">
        {meta.subtitle}
      </p>
    </div>
  );
};

export default Breadcrumbs;

