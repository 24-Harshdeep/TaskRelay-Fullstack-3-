// src/components/dashboard/ProductivityChart.jsx
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// DUMMY DATA
const data = [
  { name: 'Completed', count: 24, fill: '#3B82F6' },
  { name: 'Overdue', count: 7, fill: '#EF4444' },
];

const ProductivityChart = () => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip cursor={{fill: 'rgba(243, 244, 246, 0.5)'}} />
          <Bar dataKey="count" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ProductivityChart;