import React, { createContext, useContext, useEffect, useState } from 'react';

const ModeContext = createContext(null);

const MODE_KEY = 'taskrelay:mode';
const GROUP_KEY = 'taskrelay:groupId';

export function ModeProvider({ children }) {
  const [mode, setMode] = useState('personal'); // 'personal' | 'group'
  const [currentGroupId, setCurrentGroupId] = useState(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(MODE_KEY);
      const storedGroup = localStorage.getItem(GROUP_KEY);
      if (stored === 'group' || stored === 'personal') setMode(stored);
      if (storedGroup) setCurrentGroupId(storedGroup);
    } catch (e) {
      // ignore localStorage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(MODE_KEY, mode);
    } catch (e) {}
  }, [mode]);

  useEffect(() => {
    try {
      if (currentGroupId) localStorage.setItem(GROUP_KEY, currentGroupId);
      else localStorage.removeItem(GROUP_KEY);
    } catch (e) {}
  }, [currentGroupId]);

  const value = {
    mode,
    setMode,
    isGroup: mode === 'group',
    currentGroupId,
    setCurrentGroupId,
  };

  return <ModeContext.Provider value={value}>{children}</ModeContext.Provider>;
}

export function useMode() {
  const ctx = useContext(ModeContext);
  if (!ctx) throw new Error('useMode must be used within ModeProvider');
  return ctx;
}

export default ModeContext;
