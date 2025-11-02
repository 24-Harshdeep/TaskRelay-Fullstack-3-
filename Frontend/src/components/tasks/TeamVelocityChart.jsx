// src/components/dashboard/TeamVelocityChart.jsx
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// DUMMY DATA - you would generate this from your tasks array
const data = [
  { name: 'Mon', tasks: 2 }, { name: 'Tue', tasks: 3 },
  { name: 'Wed', tasks: 2 }, { name: 'Thu', tasks: 5 },
  { name: 'Fri', tasks: 6 }, { name: 'Sat', tasks: 7 },
];

const TeamVelocityChart = () => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm h-[350px]">
      <h3 className="font-semibold text-gray-800 mb-4">Team Velocity Over Time</h3>
      <ResponsiveContainer width="100%" height="90%">
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Area type="monotone" dataKey="tasks" stroke="#6366F1" fillOpacity={1} fill="url(#colorUv)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TeamVelocityChart;