// src/components/dashboard/PriorityDonutChart.jsx
import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';

const COLORS = { High: '#EF4444', Medium: '#F59E0B', Low: '#22C55E' };

const PriorityDonutChart = ({ tasks }) => {
  const data = useMemo(() => {
    const counts = tasks.reduce((acc, task) => {
      acc[task.priority] = (acc[task.priority] || 0) + 1;
      return acc;
    }, {});
    return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
  }, [tasks]);

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm h-[350px]">
      <h3 className="font-semibold text-gray-800 mb-4">Task Distribution by Priority</h3>
      <ResponsiveContainer width="100%" height="90%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
            ))}
          </Pie>
          <Legend iconType="circle" />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PriorityDonutChart;