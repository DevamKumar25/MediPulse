import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('nirog_token') || null);
  const [loading, setLoading] = useState(true);

  // Load user profile on initial mount if token exists
  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await api.get('/auth/me');
        if (res.data.success) {
          setUser(res.data.data.user);
          setDoctor(res.data.data.doctor);
        }
      } catch (err) {
        console.error('Failed to restore session:', err);
        localStorage.removeItem('nirog_token');
        setToken(null);
        setUser(null);
        setDoctor(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [token]);

  const login = async (email, password, role) => {
    try {
      const res = await api.post('/auth/login', { email, password, role });
      if (res.data.success) {
        const { user: userData, doctor: docData, token: authToken } = res.data.data;
        localStorage.setItem('nirog_token', authToken);
        setToken(authToken);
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
        localStorage.setItem('nirog_token', authToken);
        setToken(authToken);
        setUser(newUser);
        setDoctor(docData);
        toast.success(`Account created successfully! Welcome to Nirog Care.`);
        return { success: true, user: newUser };
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed.';
      toast.error(message);
      return { success: false, message };
    }
  };

  const logout = () => {
    localStorage.removeItem('nirog_token');
    setToken(null);
    setUser(null);
    setDoctor(null);
    toast.success('Logged out successfully');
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
    } catch (err) {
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
