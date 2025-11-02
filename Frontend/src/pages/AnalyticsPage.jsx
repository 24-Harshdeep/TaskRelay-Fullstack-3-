import React from 'react';
import Navbar from '../components/layout/Navbar';

const AnalyticsPage = () => {
  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-amber-50 via-pink-50 to-indigo-50">
      <Navbar />
      <main className="flex-grow p-8">
        <div className="max-w-4xl mx-auto rounded-xl p-6 bg-gradient-to-r from-pink-500 via-indigo-500 to-amber-400 text-white shadow-2xl">
          <h1 className="text-2xl font-extrabold mb-4">Analytics & Insights</h1>
          <p className="text-white/90">
            This is where your weekly and monthly reports will be displayed.
          </p>
          <div className="mt-6 border-t border-white/20 pt-6">
            <h2 className="text-xl font-semibold text-white/95">Coming Soon</h2>
            <ul className="list-disc list-inside text-white/80 mt-2 space-y-1">
              <li>Tasks Completed vs. Created charts.</li>
              <li>Team productivity trends.</li>
              <li>AI-powered performance summaries.</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AnalyticsPage;