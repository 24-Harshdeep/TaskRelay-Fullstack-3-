// src/components/dashboard/KanbanPreview.jsx
import React from 'react';
import TaskCard from '../tasks/TaskCard';

const KanbanPreview = ({ tasks }) => {
  const columns = {
    'To Do': tasks.filter(t => t.status === 'To Do'),
    'In Progress': tasks.filter(t => t.status === 'In Progress'),
    'Done': tasks.filter(t => t.status === 'Done'),
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {Object.entries(columns).map(([title, tasksInColumn]) => (
        <div key={title} className="bg-white p-4 rounded-lg shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4">{title}</h3>
          <div className="space-y-3">
            {tasksInColumn.map(task => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default KanbanPreview;