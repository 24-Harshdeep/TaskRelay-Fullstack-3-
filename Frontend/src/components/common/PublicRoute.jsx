
import React from 'react';
import { Navigate } from 'react-router-dom';
// THIS LINE WAS LIKELY MISSING HERE TOO
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const PublicRoute = ({ children }) => {
  // This line requires 'useAuth' to be imported
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  // If loading is done and there IS a user, redirect away from login page
  return user ? <Navigate to="/" replace /> : children;
};

export default PublicRoute;