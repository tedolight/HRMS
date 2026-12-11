import React, { createContext, useContext } from 'react';
import useEmployeeStore from '../../store';

const NotificationContext = createContext(null);
export const NotificationProvider = ({ children }) => {
  const { notifications, markNotificationsRead } = useEmployeeStore();
  return (
    <NotificationContext.Provider value={{ notifications, markNotificationsRead }}>
      {children}
    </NotificationContext.Provider>
  );
};
export const useNotifications = () => useContext(NotificationContext);
export default NotificationContext;

