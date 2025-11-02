import React from 'react';
import { Navigate } from 'react-router-dom';
// THIS LINE WAS MISSING
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const PrivateRoute = ({ children }) => {
  // This line requires 'useAuth' to be imported
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  // If loading is done and there's no user, redirect to login
  return user ? children : <Navigate to="/login" replace />;
};

export default PrivateRoute;