
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { getPoliticians } from '../api/politicians';
import { login as loginApi } from '../api/auth';

export const useAuth = () => {
  const { isAuthenticated, user, login, logout, setPoliticians, setLoading, setError } = useAppContext();
  const navigate = useNavigate();
  const [loading, setLoadingState] = useState(false);

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');
      if (token && savedUser) {
        try {
          login(JSON.parse(savedUser));
          setLoading(true);
          const response = await getPoliticians();
          setPoliticians(response.data);
          setLoading(false);
        } catch (err) {
          setError('Failed to load politicians');
          setLoading(false);
          // Token might be expired, clear and redirect
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          navigate('/login');
        }
      }
    };
    initializeAuth();
  }, []);

  const loginHandler = async (credentials) => {
    setLoadingState(true);
    try {
      const response = await loginApi(credentials);
      const { token, refreshToken, user: userData } = response.data;

      login(userData);
      localStorage.setItem('token', token);
      localStorage.setItem('refreshToken', refreshToken);

      try {
        setLoading(true);
        const politiciansResponse = await getPoliticians();
        setPoliticians(politiciansResponse.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load politicians');
        setLoading(false);
      }

      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid credentials');
    } finally {
      setLoadingState(false);
    }
  };

  const logoutHandler = () => {
    logout();
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return {
    isAuthenticated,
    user,
    loading,
    login: loginHandler,
    logout: logoutHandler,
  };
};
