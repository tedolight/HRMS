import React from 'react';
import FilterBar from '../common/FilterBar';

export const NotificationFilters = ({
  searchQuery,
  onSearchChange,
  activeFilter,
  onFilterChange,
  actions,
}) => {
  const filters = [
    { id: 'all', label: 'All Alerts' },
    { id: 'unread', label: 'Unread Only' },
    { id: 'leave', label: 'Leave' },
    { id: 'payroll', label: 'Payroll' },
    { id: 'recruitment', label: 'Recruitment' },
  ];

  return (
    <FilterBar
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      searchPlaceholder="Search system notifications and logs..."
      filters={filters}
      activeFilter={activeFilter}
      onFilterChange={onFilterChange}
      actions={actions}
    />
  );
};

export default NotificationFilters;
