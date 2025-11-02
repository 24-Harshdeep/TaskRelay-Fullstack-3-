// src/pages/HomePage.jsx (REPLACE your existing file)
import React, { useState } from 'react';
import Navbar from '../components/layout/Navbar';
import DashboardView from '../components/views/DashboardView';
// Import your other views like TaskBoardView, TaskListView here

const HomePage = () => {
  const [activeView, setActiveView] = useState('dashboard'); // 'dashboard', 'board', 'list', 'analytics'

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView />;
      // Add your other views here
      // case 'board':
      //   return <TaskBoardView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="bg-gray-100 min-h-screen">
      <Navbar activeView={activeView} setActiveView={setActiveView} />
      <main className="max-w-screen-xl mx-auto p-6">
        {renderActiveView()}
      </main>
    </div>
  );
};

export default HomePage;