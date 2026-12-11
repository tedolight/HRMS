import React from 'react';
import LeaveOverview from './LeaveOverview';

export const LeaveRequests = ({ onNavigate }) => {
  return <LeaveOverview onNavigate={onNavigate} initialStatus="PENDING" />;
};

export default LeaveRequests;
