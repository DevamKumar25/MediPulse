import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Loader } from './Loader';

const ProtectedRoute = ({ allowedRole }) => {
  const { isAuthenticated, loading, role } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-page">
        <Loader message="Verifying session..." size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={`/login${allowedRole ? `?role=${allowedRole}` : ''}`} replace />;
  }

  if (allowedRole && role !== allowedRole) {
    return <Navigate to={role === 'partner' ? '/partner/dashboard' : '/app'} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
