import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useMode } from '../context/ModeContext';
import DashboardView from './views/DashboardView';
import BoardView from './views/BoardView';
import ListView from './views/ListView';

const tabs = ['Dashboard', 'Board', 'List'];

export default function PrototypeApp() {
  const [active, setActive] = useState('Dashboard');
  const { mode, setMode, isGroup } = useMode();

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-pink-50 to-amber-50">
      <header className={`w-full bg-gradient-to-r ${isGroup ? 'from-purple-600 via-indigo-600 to-purple-500' : 'from-indigo-600 via-pink-600 to-amber-500'} py-6 shadow-lg mb-8`}> 
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-white font-extrabold text-lg ${isGroup ? 'bg-gradient-to-tr from-purple-700 to-indigo-400' : 'bg-gradient-to-tr from-indigo-600 to-teal-400'}`}>TR</div>
            <div>
              <div className="text-xl font-semibold text-white">TaskRelay</div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            {tabs.map(t => (
              <button
                key={t}
                onClick={() => setActive(t)}
                className={`text-sm font-semibold px-4 py-2 rounded-lg ${active === t ? (isGroup ? 'bg-white/20 text-white shadow-lg' : 'bg-white/20 text-white shadow-lg') : 'text-white/90 hover:opacity-95'}`}
              >
                {t}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3 text-white">
              <img src="/logo192.png" alt="avatar" className="w-9 h-9 rounded-full border-2 border-white" />
              <div className="text-sm">Harshdeep Kaur</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setMode('personal')}
                className={`px-3 py-1 rounded-md text-sm font-medium ${mode === 'personal' ? 'bg-white/20 text-white' : 'text-white/90 bg-white/10'}`}
              >
                👤
              </button>
              <button
                onClick={() => setMode('group')}
                className={`px-3 py-1 rounded-md text-sm font-medium ${mode === 'group' ? 'bg-white/20 text-white' : 'text-white/90 bg-white/10'}`}
              >
                👥
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto">
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35 }}
        >
          {active === 'Dashboard' && <DashboardView />}
          {active === 'Board' && <BoardView />}
          {active === 'List' && <ListView />}
        </motion.div>
      </main>
    </div>
  );
}
