// src/components/dashboard/BoardPreview.jsx
import React from 'react';
import TaskCard from '../tasks/TaskCard';

// DUMMY DATA
const tasks = [
    { id: 'task-1', title: 'Fix login bug', status: 'To Do', priority: 'High', due: 'Oct 31' },
    { id: 'task-2', title: 'Develop API endpoints', status: 'In Progress', priority: 'High', due: 'Nov 2' },
    { id: 'task-3', title: 'Write user documentation', status: 'Done', priority: 'Low', due: 'Nov 5' },
    { id: 'task-4', title: 'Design Landing Page', status: 'To Do', priority: 'Medium', due: 'Nov 1' },
];

const BoardPreview = () => {
  return (
    <div className="bg-white p-4 rounded-xl shadow-sm space-y-4">
      {['To Do', 'In Progress', 'Done'].map(status => (
        <div key={status}>
          <h4 className="text-sm font-semibold text-gray-600 mb-2">{status}</h4>
          <div className="space-y-2">
            {tasks.filter(t => t.status === status).map(task => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default BoardPreview;