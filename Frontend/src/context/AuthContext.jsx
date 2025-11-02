// src/context/AuthContext.jsx (FINAL AND COMPLETE)

import React, { createContext, useState, useEffect, useCallback, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import * as authApi from '../api/auth'; // Your API service file for authentication

// Create the context
const AuthContext = createContext();

// Create a custom hook for easy access to the context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Create the AuthProvider component that will wrap your application
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // --- STATE FOR THE LOGOUT CONFIRMATION MODAL ---
  // This state is controlled here and used by the global LogoutModal component.
  const [isLogoutModalOpen, setLogoutModalOpen] = useState(false);
  // --- END OF STATE ---

  const navigate = useNavigate();

  // Checks if a user is already logged in (e.g., via a token) when the app first loads
  const checkLoggedIn = useCallback(async () => {
    try {
      const userData = await authApi.getProfile();
      setUser(userData);
      // If we just got user data and we're on login page, redirect to dashboard
      if (window.location.pathname === '/login') {
        navigate('/', { replace: true });
      }
    } catch (error) {
      setUser(null); // No valid token or server error, so no user
    } finally {
      setLoading(false);
    }
  }, [navigate]); // Add navigate to dependency array

  useEffect(() => {
    checkLoggedIn();
    
    // Listen for OAuth success (when backend redirects with ?oauth=success)
    const params = new URLSearchParams(window.location.search);
    if (params.get('oauth') === 'success') {
      // Clear the query param and re-check user (cookie should be set)
      window.history.replaceState({}, '', window.location.pathname);
      // Force a profile check after OAuth
      checkLoggedIn();
    }
  }, [checkLoggedIn]);
  
  // Handles the user login process
  const login = async (email, password) => {
    try {
      const userData = await authApi.login({ email, password });
      // If backend returned a token, store it and attach to axios
      if (userData && userData.token) {
        // Lazy import to avoid circular deps
        const { setAuthToken } = await import('../api/api');
        setAuthToken(userData.token);
      }
      setUser(userData);
      navigate('/'); // Redirect to the main dashboard on successful login
    } catch (error) {
      console.error('Login failed in AuthContext:', error);
      throw error; // Re-throw the error for the login form to display a message to the user
    }
  };

  // Handles the new user registration process
  const signup = async (username, email, password) => {
    try {
      const userData = await authApi.register({ username, email, password });
      // Don't auto-login - let user manually login after signup
      // This ensures they see the login page and confirm their credentials
      return { success: true }; // Indicate signup was successful
    } catch (error) {
      console.error('Signup failed in AuthContext:', error);
      throw error; // Re-throw the error for the signup form to handle
    }
  };

  // --- FINALIZED LOGOUT LOGIC ---
  
  /**
   * Step 1: This function is called by a UI element (e.g., the Navbar button) 
   * to begin the logout process by opening the confirmation modal.
   */
  const logout = () => {
    setLogoutModalOpen(true);
  };

  /**
   * Step 2: This function is called by the LogoutModal's "Confirm" button.
   * It handles the actual API call and client-side state changes.
   */
  const confirmLogout = async () => {
    try {
      await authApi.logout(); // Call the backend to invalidate the session/token
      // Remove token from axios/localStorage
      const { setAuthToken } = await import('../api/api');
      setAuthToken(null);
      setUser(null); // Clear the user from the state
      setLogoutModalOpen(false); // Close the modal
      
      // Navigate to login page and force a page reload to clear all state
      navigate('/login', { replace: true });
      // Force a hard reload to ensure everything is cleared
      window.location.href = '/login';

    } catch (error) {
      console.error('Logout failed in AuthContext:', error);
      // Even if logout API fails, clear local state and redirect
      const { setAuthToken } = await import('../api/api');
      setAuthToken(null);
      setUser(null);
      setLogoutModalOpen(false);
      window.location.href = '/login';
    }
  };
  // --- END OF FINALIZED LOGIC ---

  // The value object that will be provided to all consuming components
  const value = { 
    user, 
    loading, 
    login, 
    signup, 
    logout, // The function to OPEN the modal
    confirmLogout, // The function to CONFIRM and execute the logout
    isLogoutModalOpen, // The boolean state of the modal (true/false)
    setLogoutModalOpen, // The function to manually close the modal (e.g., 'Cancel' button)
  };
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};