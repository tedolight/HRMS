import { createContext, useContext } from 'react';
import useAdminStore from '../../store';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const notifications = useAdminStore((state) => state.notifications);
  const markNotificationAsRead = useAdminStore((state) => state.markNotificationAsRead);
  const markAllNotificationsAsRead = useAdminStore((state) => state.markAllNotificationsAsRead);
  const deleteNotification = useAdminStore((state) => state.deleteNotification);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        deleteNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useNotificationContext = () => useContext(NotificationContext);
export default NotificationContext;
