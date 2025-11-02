import React from 'react';
import StatCard from '../ui/StatCard';
import { TASKS } from '../data';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

function computeStats(tasks) {
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'Done').length;
  const pending = tasks.filter(t => t.status !== 'Done').length;
  const overdue = tasks.filter(t => new Date(t.due) < new Date() && t.status !== 'Done').length;
  return { total, completed, pending, overdue };
}

export default function DashboardView() {
  const stats = computeStats(TASKS);
  const chartData = [
    { name: 'Mon', value: 2 },
    { name: 'Tue', value: 4 },
    { name: 'Wed', value: 3 },
    { name: 'Thu', value: 5 },
    { name: 'Fri', value: 4 },
    { name: 'Sat', value: 6 }
  ];

  const donutData = [
    { name: 'High', value: TASKS.filter(t => t.priority === 'High').length },
    { name: 'Medium', value: TASKS.filter(t => t.priority === 'Medium').length },
    { name: 'Low', value: TASKS.filter(t => t.priority === 'Low').length }
  ];
  const COLORS = ['#FB6C6C', '#FACC15', '#34D399'];

  return (
    <div className="space-y-6">
      {/* Top stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Tasks" value={stats.total} color="blue" large />
        <StatCard title="Completed This Week" value={stats.completed} color="green" large />
        <StatCard title="Overdue Tasks" value={stats.overdue} color="red" large />
        <StatCard title="Active Projects" value={3} color="indigo" large />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow">
          <h3 className="text-lg font-semibold mb-4">Team Velocity Over Time</h3>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" tick={{ fill: '#6b7280' }} />
                <YAxis allowDecimals={false} tick={{ fill: '#6b7280' }} />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#7c3aed" fillOpacity={1} fill="url(#colorUv)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow">
          <h3 className="text-lg font-semibold mb-4">Task Distribution by Priority</h3>
          <div className="flex items-center gap-4">
            <div style={{ width: 140, height: 140 }}>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie dataKey="value" data={donutData} innerRadius={40} outerRadius={60} startAngle={90} endAngle={-270}>
                    {donutData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1">
              <ul className="space-y-3">
                <li className="flex items-center justify-between"><div className="flex items-center gap-3"><span className="w-3 h-3 rounded-full bg-red-400" /> <span>High</span></div> <span>{donutData[0].value}</span></li>
                <li className="flex items-center justify-between"><div className="flex items-center gap-3"><span className="w-3 h-3 rounded-full bg-yellow-400" /> <span>Medium</span></div> <span>{donutData[1].value}</span></li>
                <li className="flex items-center justify-between"><div className="flex items-center gap-3"><span className="w-3 h-3 rounded-full bg-green-400" /> <span>Low</span></div> <span>{donutData[2].value}</span></li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Kanban area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {['To Do', 'In Progress', 'Done'].map(col => (
          <div key={col} className="bg-white rounded-2xl p-4 shadow">
            <h4 className="font-semibold mb-4">{col}</h4>
            <div className="space-y-4">
              {TASKS.filter(t => t.status === col).map(t => (
                <div key={t.id} className="p-4 bg-slate-50 rounded-lg shadow-sm hover:shadow-md transition">
                  <div className="font-medium">{t.title}</div>
                  <div className="text-xs text-slate-500 mt-1">{t.description}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
