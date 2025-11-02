// src/pages/DashboardPage.jsx (This will replace your current main page)
import React, { useState } from 'react';
import Navbar from '../components/layout/Navbar';
import DashboardView from '../components/views/DashboardView';
import TaskBoardView from '../components/views/TaskBoardView';
import LogoutModal from '../components/auth/LogoutModal';
// import TaskListView from '../components/TaskListView'; // For when you build the list view

const DashboardPage = () => {
  const [activeView, setActiveView] = useState('board'); // 'dashboard', 'board', or 'list'
  const [isLogoutModalOpen, setLogoutModalOpen] = useState(false);

  // This function determines which view component to render
  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView />;
      case 'board':
        return <TaskBoardView />;
      // case 'list':
      //   return <TaskListView />;
      default:
        return <TaskBoardView />;
    }
  };

  const handleLogoutConfirm = () => {
    console.log("Logging out...");
    // Add your logic to clear tokens/session here
    // localStorage.removeItem("token");
    // window.location.href = "/login";
    setLogoutModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      <Navbar 
        activeView={activeView} 
        setActiveView={setActiveView}
        onLogoutClick={() => setLogoutModalOpen(true)}
      />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="rounded-2xl p-6 bg-white/60 backdrop-blur-md shadow-xl border border-white/50">
          {renderActiveView()}
        </div>
      </main>
      <LogoutModal 
        isOpen={isLogoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        onConfirm={handleLogoutConfirm}
      />
    </div>
  );
};

export default DashboardPage;