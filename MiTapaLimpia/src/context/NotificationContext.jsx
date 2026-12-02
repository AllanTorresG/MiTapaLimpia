import { createContext, useContext, useState } from "react";
import Notification from "../components/Notification";

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notification, setNotification] = useState(null);

  const notify = (type, message) => {
    setNotification({ type, message });
  };

  const dismiss = () => {
    setNotification(null);
  };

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

export const useNotification = () => {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error("useNotification must be used within NotificationProvider");
  }

  return context;
};
