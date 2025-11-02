// src/components/dashboard/StatCard.jsx
import React from 'react';

const StatCard = ({ title, value, hasToggle = false }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        {hasToggle && <div className="w-10 h-5 bg-blue-500 rounded-full p-1 flex items-center"><div className="w-3 h-3 bg-white rounded-full ml-auto"></div></div>}
      </div>
      <p className="text-4xl font-bold text-gray-800 mt-2">{value}</p>
    </div>
  );
};

export default StatCard;