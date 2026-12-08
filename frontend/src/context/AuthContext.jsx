import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';
import { getAccessToken, setAccessToken, onAccessToken } from '../api/authToken';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => onAccessToken(setToken), []);

  useEffect(() => {
    let cancelled = false;

    const restoreSession = async () => {
      try {
        const res = await api.post('/auth/refresh');
        if (cancelled || !res.data.success) return;

        setAccessToken(res.data.data.token);
        const me = await api.get('/auth/me');
        if (cancelled || !me.data.success) return;

        setUser(me.data.data.user);
        setDoctor(me.data.data.doctor);
      } catch {
        if (!cancelled) {
          setAccessToken(null);
          setUser(null);
          setDoctor(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (email, password, role) => {
    try {
      const res = await api.post('/auth/login', { email, password, role });
      if (res.data.success) {
        const { user: userData, doctor: docData, token: authToken } = res.data.data;
        setAccessToken(authToken);
        setUser(userData);
        setDoctor(docData);
        toast.success(`Welcome back, ${userData.name}!`);
        return { success: true, user: userData };
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed. Please check your credentials.';
      toast.error(message);
      return { success: false, message };
    }
  };

  const register = async (userData) => {
    try {
      const res = await api.post('/auth/register', userData);
      if (res.data.success) {
        const { user: newUser, doctor: docData, token: authToken } = res.data.data;
        setAccessToken(authToken);
        setUser(newUser);
        setDoctor(docData);
        toast.success('Account created successfully! Welcome to Nirog Care.');
        return { success: true, user: newUser };
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed.';
      toast.error(message);
      return { success: false, message };
    }
  };

  const logout = ({ silent } = {}) => {
    const currentToken = getAccessToken();
    setAccessToken(null);
    setUser(null);
    setDoctor(null);
    if (!silent) toast.success('Logged out successfully');

    api.post('/auth/logout', {}, {
      headers: currentToken ? { Authorization: `Bearer ${currentToken}` } : {}
    }).catch(() => {});
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    if (updatedUser?.avatar) {
      setDoctor((prev) => (prev ? { ...prev, photo: updatedUser.avatar } : prev));
    }
  };

  const updateDoctor = (updatedDoctor) => {
    setDoctor(updatedDoctor);
    if (updatedDoctor?.photo) {
      setUser((prev) => (prev ? { ...prev, avatar: updatedDoctor.photo } : prev));
    }
  };

  const joinMembership = async () => {
    try {
      const res = await api.post('/users/join-membership');
      if (res.data.success) {
        setUser(res.data.data);
        toast.success('Congratulations! Nirog Care Membership Activated!');
        return { success: true };
      }
    } catch {
      toast.error('Failed to activate membership');
      return { success: false };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        doctor,
        token,
        role: user?.role || null,
        isAuthenticated: !!token && !!user,
        loading,
        login,
        register,
        logout,
        updateUser,
        updateDoctor,
        joinMembership
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
