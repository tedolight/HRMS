import { createContext, useContext } from 'react';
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
// eslint-disable-next-line react-refresh/only-export-components
export const useNotifications = () => useContext(NotificationContext);
export default NotificationContext;

