import React, { useMemo, useState } from 'react';
import { TASKS, USERS } from '../data';

function getUserNames(ids = []) {
  return ids.map(id => (USERS.find(u => u.id === id) || { name: 'User' }).name);
}

export default function ListView() {
  const [q, setQ] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const filtered = useMemo(() => {
    return TASKS.filter(t => {
      if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
      const assigneeNames = getUserNames(t.assignees).join(' ');
      if (q && !(`${t.title} ${t.description} ${assigneeNames}`).toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [q, priorityFilter]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search tasks..." className="flex-1 p-2 border rounded-md" />
        <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} className="p-2 border rounded-md">
          <option>All</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow">
        <table className="w-full">
          <thead>
            <tr className="text-sm text-slate-500 text-left">
              <th className="py-2">Task</th>
              <th>Priority</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Assigned</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(t => (
              <tr key={t.id} className="border-t hover:bg-slate-50">
                <td className="py-3">{t.title}</td>
                <td>{t.priority}</td>
                <td>{t.due}</td>
                <td>{t.status}</td>
                <td>{getUserNames(t.assignees).join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
