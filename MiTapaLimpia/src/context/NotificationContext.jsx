import { useCallback, useState } from "react";
import Notification from "../components/Notification";
import NotificationContext from "./notificationStore";

export const NotificationProvider = ({ children }) => {
  const [notification, setNotification] = useState(null);

  const notify = useCallback((type, message) => {
    setNotification({ type, message });
  }, []);

  const dismiss = useCallback(() => {
    setNotification(null);
  }, []);

  return (
    <NotificationContext.Provider value={{ notify }}>
      {children}

      {notification && (
        <div className="fixed inset-x-4 top-4 z-[4000] sm:inset-x-auto sm:right-5 sm:top-5 sm:w-80">
          <Notification
            type={notification.type}
            message={notification.message}
            onClose={dismiss}
          />
        </div>
      )}
    </NotificationContext.Provider>
  );
};
