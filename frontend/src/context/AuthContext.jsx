import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('careerconnect_token') || null);
  const [loading, setLoading] = useState(true);

  // Initialize and verify user on mount or token change
  useEffect(() => {
    const fetchCurrentUser = async () => {
      const storedToken = localStorage.getItem('careerconnect_token');
      if (!storedToken) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      try {
        const res = await api.get('/auth/me');
        if (res.data.success) {
          setUser(res.data.user);
          setProfile(res.data.profile);
        }
      } catch (err) {
        console.warn('Session verification failed, resetting token:', err.message);
        localStorage.removeItem('careerconnect_token');
        setToken(null);
        setUser(null);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentUser();
  }, [token]);

  const formatAuthError = (err, fallbackMessage) => {
    if (err.response?.data?.message) {
      return err.response.data.message;
    }
    if (err.code === 'ECONNABORTED') {
      return 'Request timed out while waiting for the backend server. Please try again in a few seconds.';
    }
    if (!err.response) {
      return 'Unable to connect to the server. Please verify the API URL or try again shortly while the backend wakes up.';
    }
    if (err.response.status === 404 || err.response.status === 405) {
      return 'API endpoint not found. Please check the frontend VITE_API_URL configuration.';
    }
    if (err.response.status >= 500) {
      return 'Server is temporarily unavailable or waking up. Please try again shortly.';
    }
    return fallbackMessage;
  };

  // Login handler
  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (typeof res.data !== 'object' || res.data === null) {
        return {
          success: false,
          message: 'Unexpected response from server. Please check the frontend VITE_API_URL configuration.',
        };
      }
      if (res.data.success) {
        localStorage.setItem('careerconnect_token', res.data.token);
        setToken(res.data.token);
        setUser(res.data.user);
        setProfile(res.data.profile);
        return { success: true, user: res.data.user };
      }
      return { success: false, message: res.data.message || 'Login failed' };
    } catch (err) {
      return {
        success: false,
        message: formatAuthError(err, 'Login failed. Please check your credentials.'),
      };
    }
  };

  // Student Registration handler
  const registerStudent = async (formData) => {
    try {
      const res = await api.post('/auth/register-student', formData);
      if (typeof res.data !== 'object' || res.data === null) {
        return {
          success: false,
          message: 'Unexpected response from server. Please check the frontend VITE_API_URL configuration.',
        };
      }
      if (res.data.success) {
        localStorage.setItem('careerconnect_token', res.data.token);
        setToken(res.data.token);
        setUser(res.data.user);
        setProfile(res.data.profile);
        return { success: true, user: res.data.user };
      }
      return { success: false, message: res.data.message || 'Registration failed' };
    } catch (err) {
      return {
        success: false,
        message: formatAuthError(err, 'Registration failed. Please check the form fields.'),
      };
    }
  };

  // Employer Registration handler
  const registerEmployer = async (formData) => {
    try {
      const res = await api.post('/auth/register-employer', formData);
      if (typeof res.data !== 'object' || res.data === null) {
        return {
          success: false,
          message: 'Unexpected response from server. Please check the frontend VITE_API_URL configuration.',
        };
      }
      if (res.data.success) {
        localStorage.setItem('careerconnect_token', res.data.token);
        setToken(res.data.token);
        setUser(res.data.user);
        setProfile(res.data.profile);
        return { success: true, user: res.data.user, message: res.data.message };
      }
      return { success: false, message: res.data.message || 'Registration failed' };
    } catch (err) {
      return {
        success: false,
        message: formatAuthError(err, 'Registration failed. Please try again.'),
      };
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('careerconnect_token');
    setToken(null);
    setUser(null);
    setProfile(null);
  };

  // Refresh profile or user state
  const refreshUser = async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data.success) {
        setUser(res.data.user);
        setProfile(res.data.profile);
      }
    } catch (err) {
      console.error('Refresh user error:', err);
    }
  };

  const updateProfileState = (newProfile) => {
    setProfile(newProfile);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        token,
        loading,
        isAuthenticated: !!user,
        role: user?.role,
        login,
        registerStudent,
        registerEmployer,
        logout,
        refreshUser,
        updateProfileState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
