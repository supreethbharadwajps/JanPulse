import { useNotification } from '../contexts/NotificationContext';

export const useNotificationHook = () => {
  const { addNotification, removeNotification, clearNotifications } = useNotification();

  const showSuccess = (message, duration = 5000) => {
    addNotification({
      message,
      type: 'success',
      duration,
    });
  };

  const showError = (message, duration = 5000) => {
    addNotification({
      message,
      type: 'error',
      duration,
    });
  };

  const showWarning = (message, duration = 5000) => {
    addNotification({
      message,
      type: 'warning',
      duration,
    });
  };

  const showInfo = (message, duration = 5000) => {
    addNotification({
      message,
      type: 'info',
      duration,
    });
  };

  return {
    showSuccess,
    showError,
    showWarning,
    showInfo,
    removeNotification,
    clearNotifications,
  };
};