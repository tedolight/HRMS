import React from 'react';
import NotificationItem from './NotificationItem';
import useEmployeeStore from '../../store';

export default function NotificationList() {
  const { notifications } = useEmployeeStore();

  return (
    <div className="space-y-3">
      {notifications.map((n) => (
        <NotificationItem key={n.id} notification={n} />
      ))}
    </div>
  );
}

