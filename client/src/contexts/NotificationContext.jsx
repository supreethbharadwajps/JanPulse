import React, { createContext, useContext, useReducer } from 'react';
import Notification from '../components/ui/Notification';

// Initial state
const initialState = {
  notifications: [],
};

// Action types
const ACTIONS = {
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
  CLEAR_NOTIFICATIONS: 'CLEAR_NOTIFICATIONS',
};

// Reducer
const notificationReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.ADD_NOTIFICATION:
      return {
        ...state,
        notifications: [...state.notifications, action.payload],
      };
    case ACTIONS.REMOVE_NOTIFICATION:
      return {
        ...state,
        notifications: state.notifications.filter(
          (notification) => notification.id !== action.payload.id
        ),
      };
    case ACTIONS.CLEAR_NOTIFICATIONS:
      return {
        ...state,
        notifications: [],
      };
    default:
      return state;
  }
};

// Create context
const NotificationContext = createContext();

// Provider component
export const NotificationProvider = ({ children }) => {
  const [state, dispatch] = useReducer(notificationReducer, initialState);

  const addNotification = (notification) => {
    const id = Date.now() + Math.random();
    dispatch({
      type: ACTIONS.ADD_NOTIFICATION,
      payload: { ...notification, id },
    });

    // Auto remove notification after duration
    if (notification.duration !== 0) {
      setTimeout(() => {
        dispatch({
          type: ACTIONS.REMOVE_NOTIFICATION,
          payload: { id },
        });
      }, notification.duration || 5000);
    }
  };

  const removeNotification = (id) => {
    dispatch({
      type: ACTIONS.REMOVE_NOTIFICATION,
      payload: { id },
    });
  };

  const clearNotifications = () => {
    dispatch({
      type: ACTIONS.CLEAR_NOTIFICATIONS,
    });
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications: state.notifications,
        addNotification,
        removeNotification,
        clearNotifications,
      }}
    >
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {state.notifications.map((notification) => (
          <Notification
            key={notification.id}
            message={notification.message}
            type={notification.type}
            duration={notification.duration}
            onClose={() => removeNotification(notification.id)}
          />
        ))}
      </div>
      {children}
    </NotificationContext.Provider>
  );
};

// Custom hook to use the context
export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export default NotificationContext;