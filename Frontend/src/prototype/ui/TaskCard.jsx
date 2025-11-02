import React from 'react';
import { USERS } from '../data';

const priorityMap = {
  High: 'bg-red-100 text-red-700',
  Medium: 'bg-yellow-100 text-yellow-700',
  Low: 'bg-blue-100 text-blue-700'
};

function getUserById(id) {
  return USERS.find(u => u.id === id) || { id, name: 'User' };
}

function Initials({ name }) {
  const parts = name.split(' ');
  const letters = parts.length === 1 ? name.slice(0, 2) : parts[0][0] + parts[1][0];
  return <div className="w-6 h-6 rounded-full bg-indigo-200 text-indigo-800 text-xs flex items-center justify-center">{letters.toUpperCase()}</div>;
}

export default function TaskCard({ task }) {
  const assignees = (task.assignees || []).map(id => getUserById(id));

  return (
    <div className="p-3 bg-slate-50 rounded-xl shadow-sm hover:shadow-md transition">
      <div className="flex justify-between items-start">
        <div>
          <div className="font-semibold">{task.title}</div>
          <div className="text-xs text-slate-500 mt-1">{task.description}</div>
        </div>
        <div className="text-xs text-slate-400">{task.due}</div>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <div className={`px-2 py-1 rounded-full text-xs font-medium ${priorityMap[task.priority] || 'bg-gray-100'}`}>{task.priority}</div>
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {assignees.slice(0,3).map(a => (
              <div key={a.id} className="border-2 border-white rounded-full">
                <Initials name={a.name} />
              </div>
            ))}
          </div>
          {assignees.length > 3 && <div className="text-xs text-slate-500">+{assignees.length - 3}</div>}
        </div>
      </div>
    </div>
  );
}
