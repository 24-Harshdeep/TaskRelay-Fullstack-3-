// src/App.jsx (CORRECTED AND FINAL)

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ModeProvider } from './context/ModeContext';
import { SocketProvider } from './context/SocketContext';
import { TaskProvider } from './context/TaskContext';
import { ToastProvider } from './context/ToastContext';
import ToastContainer from './components/common/ToastContainer';

// Import all your pages and components
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import AuthPage from './pages/AuthPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import PrototypeApp from './prototype/PrototypeApp';
import PrivateRoute from './components/common/PrivateRoute';
import PublicRoute from './components/common/PublicRoute';
import LogoutModal from './components/auth/LogoutModal';

function App() {
  return (
    <Router>
      <AuthProvider>
        <ModeProvider>
          {/* ToastProvider must wrap SocketProvider because SocketProvider uses toasts */}
          <ToastProvider>
            <SocketProvider>
              <TaskProvider>
                {/* The global Logout Modal */}
                <LogoutModal />
                {/* Toast container */}
                <ToastContainer />

                {/* All routes are now children of the Router AND the Providers */}
                <Routes>
                  {/* Public routes */}
                  <Route path="/login" element={<PublicRoute><AuthPage /></PublicRoute>} />

                  {/* Protected routes */}
                  <Route path="/" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
                  <Route path="/analytics" element={<PrivateRoute><AnalyticsPage /></PrivateRoute>} />
                  <Route path="/settings" element={<PrivateRoute><SettingsPage /></PrivateRoute>} />
                  <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
                  {/* Interactive prototype route */}
                  <Route path="/prototype" element={<PrivateRoute><PrototypeApp /></PrivateRoute>} />
                </Routes>
              </TaskProvider>
            </SocketProvider>
          </ToastProvider>
        </ModeProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;