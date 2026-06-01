import React, { createContext, useContext, useReducer, useCallback } from 'react';

const initialState = {
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  politicians: [],
  currentPolitician: null,
  isAuthenticated: !!localStorage.getItem('token'),
  loading: false,
  error: null,
};

const ACTIONS = {
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  SET_POLITICIANS: 'SET_POLITICIANS',
  SET_CURRENT_POLITICIAN: 'SET_CURRENT_POLITICIAN',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
};

const appReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.LOGIN:
      return { ...state, user: action.payload.user, isAuthenticated: true };
    case ACTIONS.LOGOUT:
      return { ...state, user: null, isAuthenticated: false, politicians: [], currentPolitician: null };
    case ACTIONS.SET_POLITICIANS:
      return { ...state, politicians: action.payload.politicians };
    case ACTIONS.SET_CURRENT_POLITICIAN:
      return { ...state, currentPolitician: action.payload.politician };
    case ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload.loading };
    case ACTIONS.SET_ERROR:
      return { ...state, error: action.payload.error };
    case ACTIONS.CLEAR_ERROR:
      return { ...state, error: null };
    default:
      return state;
  }
};

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const login = useCallback((user) => {
    localStorage.setItem('user', JSON.stringify(user));
    dispatch({ type: ACTIONS.LOGIN, payload: { user } });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    dispatch({ type: ACTIONS.LOGOUT });
  }, []);

  const setPoliticians = useCallback((politicians) => {
    dispatch({ type: ACTIONS.SET_POLITICIANS, payload: { politicians } });
  }, []);

  const setCurrentPolitician = useCallback((politician) => {
    dispatch({ type: ACTIONS.SET_CURRENT_POLITICIAN, payload: { politician } });
  }, []);

  const setLoading = useCallback((loading) => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: { loading } });
  }, []);

  const setError = useCallback((error) => {
    dispatch({ type: ACTIONS.SET_ERROR, payload: { error } });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: ACTIONS.CLEAR_ERROR });
  }, []);

  return (
    <AppContext.Provider
      value={{
        ...state,
        login,
        logout,
        setPoliticians,
        setCurrentPolitician,
        setLoading,
        setError,
        clearError,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

export default AppContext;
