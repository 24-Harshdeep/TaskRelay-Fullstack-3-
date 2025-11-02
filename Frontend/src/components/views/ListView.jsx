import React from 'react';
import { useTasks } from '../../context/TaskContext';
import TaskCard from '../tasks/TaskCard';

const ListView = () => {
  const { tasks, loading } = useTasks();

  if (loading) {
    return <p>Loading tasks...</p>;
  }
  
  const groupedTasks = tasks.reduce((acc, task) => {
      const status = task.status || 'To Do';
      if (!acc[status]) {
          acc[status] = [];
      }
      acc[status].push(task);
      return acc;
  }, {});

  return (
    <div className="max-w-4xl mx-auto">
      {['To Do', 'In Progress', 'Done'].map(status => (
          groupedTasks[status] && (
            <div key={status} className="mb-8">
              <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">{status} ({groupedTasks[status].length})</h2>
              <div className="space-y-4">
                {groupedTasks[status].map(task => (
                  <div key={task.id || task._id} className="p-4 rounded-lg bg-gradient-to-r from-white/80 to-white/30 shadow-sm">
                    <TaskCard task={task} />
                  </div>
                ))}
              </div>
            </div>
          )
      ))}
    </div>
  );
};

export default ListView;