import React, { useEffect, useState } from 'react';

const colorMap = {
  green: 'from-green-100 to-green-50 text-green-800',
  yellow: 'from-yellow-100 to-yellow-50 text-yellow-800',
  red: 'from-red-100 to-red-50 text-red-800',
  blue: 'from-blue-100 to-blue-50 text-blue-800'
};

export default function StatCard({ title, value, color = 'blue', large = false, showToggle = false }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    if (start === end) return setCount(end);
    const duration = 700;
    const stepTime = Math.max(10, Math.floor(duration / Math.abs(end - start || 1)));
    const timer = setInterval(() => {
      start += Math.sign(end - start);
      setCount(start);
      if (start === end) clearInterval(timer);
    }, stepTime);
    return () => clearInterval(timer);
  }, [value]);

  return (
    <div className={`p-6 ${large ? 'rounded-2xl' : 'rounded-xl'} bg-white shadow-md border border-white/30`}>
      <div className="flex items-start justify-between">
        <div>
          <div className="text-sm text-slate-500">{title}</div>
          <div className={`mt-3 font-extrabold ${large ? 'text-3xl' : 'text-2xl'} text-slate-900`}>{count}</div>
          <div className="text-xs text-slate-400 mt-1">+2 from last week</div>
        </div>
        {showToggle && (
          <div className="ml-4">
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 rounded-full peer-checked:bg-indigo-600 peer-focus:ring-4 peer-focus:ring-indigo-300"></div>
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
