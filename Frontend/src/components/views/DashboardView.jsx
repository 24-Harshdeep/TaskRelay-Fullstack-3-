// src/components/views/DashboardView.jsx (REPLACE your existing file)
import React, { useMemo } from 'react';
import { useTasks } from '../../context/TaskContext'; // Assumes you have a TaskContext
import StatCard from '../../prototype/ui/StatCard';
import TeamVelocityChart from '../tasks/TeamVelocityChart';
import PriorityDonutChart from '../tasks/PriorityDonutChart';
import KanbanPreview from './KanbanPreview';

const DashboardView = () => {
  // Get the real tasks from your context
  const { tasks } = useTasks();

  // --- DYNAMIC STATS LOGIC ---
  const stats = useMemo(() => {
    const completedThisWeek = tasks.filter(t => t.status === 'Done').length; // Add date logic later
    const overdue = tasks.filter(t => new Date(t.due) < new Date()).length; // Simple overdue logic
    return {
      total: tasks.length,
      completed: completedThisWeek,
      overdue: overdue,
      activeProjects: 4, // This would come from a different data source
    };
  }, [tasks]);
  // --- END DYNAMIC STATS ---

  return (
    <div className="space-y-8">
      {/* Section 1: Quick Stats with enhanced styling */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 text-white">
          <div className="text-sm font-semibold opacity-90 mb-2">Total Tasks</div>
          <div className="text-4xl font-bold">{stats.total}</div>
        </div>
        <div className="bg-gradient-to-br from-emerald-500 to-green-600 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 text-white">
          <div className="text-sm font-semibold opacity-90 mb-2">Completed This Week</div>
          <div className="text-4xl font-bold">{stats.completed}</div>
        </div>
        <div className="bg-gradient-to-br from-rose-500 to-red-600 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 text-white">
          <div className="text-sm font-semibold opacity-90 mb-2">Overdue Tasks</div>
          <div className="text-4xl font-bold">{stats.overdue}</div>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-violet-600 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 text-white">
          <div className="text-sm font-semibold opacity-90 mb-2">Active Projects</div>
          <div className="text-4xl font-bold">{stats.activeProjects}</div>
        </div>
      </div>

      {/* Section 2: Charts with enhanced container */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-200">
          <TeamVelocityChart tasks={tasks} />
        </div>
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-200">
          <PriorityDonutChart tasks={tasks} />
        </div>
      </div>

      {/* Section 3: Kanban Preview with enhanced container */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-200">
        <KanbanPreview tasks={tasks} />
      </div>
    </div>
  );
};

export default DashboardView;