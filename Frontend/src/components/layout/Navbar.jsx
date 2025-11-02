// src/components/layout/Navbar.jsx (REPLACE your existing file)
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext'; // Make sure path is correct
import { PlusCircle } from 'lucide-react';
import AddTaskModal from '../tasks/AddTaskModal';
import GroupSelector from './GroupSelector';
import GroupChatModal from './GroupChatModal';
import { useMode } from '../../context/ModeContext';

const Navbar = ({ activeView, setActiveView }) => {
  const { user, logout } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'board', label: 'Board' },
  ];

  const [isAddOpen, setAddOpen] = useState(false);
  const { mode, currentGroupId } = useMode();
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    // listen for the openGroupChat event (dispatched by GroupSelector)
    const handler = () => setChatOpen(true);
    window.addEventListener('openGroupChat', handler);
    return () => window.removeEventListener('openGroupChat', handler);
  }, []);

  return (
    <header className="bg-gradient-to-r from-purple-700 via-purple-600 to-indigo-600 text-white shadow-md sticky top-0 z-20">
      <div className="max-w-screen-xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Left Side: Logo & Navigation */}
          <div className="flex items-center gap-10">
            <div className="flex items-center gap-2">
              <span className="bg-transparent text-white font-bold text-lg w-8 h-8 flex items-center justify-center rounded-lg border-2 border-white/20">T</span>
              <span className="text-xl font-bold text-white">TaskRelay</span>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={`text-sm font-medium transition-opacity ${
                      activeView === item.id 
                        ? 'text-white' 
                        : 'text-white/70 hover:text-white opacity-90'
                    }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Right Side: Group selector, Add Task, User Profile */}
          <div className="flex items-center gap-6">
            <GroupSelector />
            {/* Chat button: visible when a group is selected */}
            {/* Chat button - visible always, enabled only when a group is selected */}
            <>
              <button
                onClick={() => (mode === 'group' && currentGroupId ? setChatOpen(true) : null)}
                disabled={!(mode === 'group' && currentGroupId)}
                title={mode === 'group' && currentGroupId ? 'Open group chat' : 'Select a group to open chat'}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${mode === 'group' && currentGroupId ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-white/5 text-white/40 cursor-not-allowed'}`}
              >
                Chat
              </button>
              <GroupChatModal isOpen={chatOpen} onClose={() => setChatOpen(false)} />
            </>
            <>
              <button onClick={() => setAddOpen(true)} className="hidden sm:flex items-center gap-2 bg-white/10 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/20 transition">
                <PlusCircle className="w-4 h-4" />
                Add Task
              </button>
              <AddTaskModal isOpen={isAddOpen} onClose={() => setAddOpen(false)} />
            </>
            <div className="flex items-center gap-3">
              {/* Initials avatar */}
              <div className="w-8 h-8 rounded-full flex items-center justify-center bg-indigo-600 text-white font-semibold border-2 border-white/50">
                {(() => {
                  const name = user?.username || user?.email || 'U';
                  const parts = String(name).split(/\s+/).filter(Boolean);
                  if (parts.length === 1) return parts[0].slice(0,2).toUpperCase();
                  return (parts[0][0] + (parts[1]?.[0] || '')).toUpperCase();
                })()}
              </div>
              <span className="text-sm font-medium text-white">{user?.username || 'User'}</span>
              <button onClick={() => logout()} className="ml-2 text-sm bg-white/10 text-white px-3 py-1 rounded hover:bg-white/20">Logout</button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;