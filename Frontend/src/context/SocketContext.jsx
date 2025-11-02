import React, { createContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useAuth();
  const { addToast } = useToast();

  useEffect(() => {
    // Connect to same origin; Vite dev server will proxy /socket.io to the backend
    const newSocket = io(undefined, {
      withCredentials: true,
      path: '/socket.io'
    });
    setSocket(newSocket);

    // Ask for notification permission (once) and listen for reminders
    if (typeof Notification !== 'undefined' && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      try { Notification.requestPermission(); } catch (e) { /* ignore */ }
    }

    // Listen for reminders and show toast / browser notification
    const reminderHandler = (data) => {
      const msg = data?.message || `Reminder: ${data?.title}`;
      addToast(msg);
      // browser notification
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification('Task Reminder', { body: msg });
      }
    };

    newSocket.on('task_reminder', reminderHandler);

    return () => {
      newSocket.off('task_reminder', reminderHandler);
      newSocket.close();
    };
  }, [addToast]);

  // Rehydrate locally scheduled timers from localStorage and listen for new timers
  useEffect(() => {
    if (!addToast) return;

    const scheduleEntry = (entry) => {
      try {
        const now = Date.now();
        if (!entry || !entry.endTs) return;
        const delay = entry.endTs - now;
        if (delay <= 0) {
          // already due, fire immediately and remove
          addToast(`Timer finished: ${entry.title || 'Task'}`, { type: 'reminder' });
          try { if (typeof Notification !== 'undefined' && Notification.permission === 'granted') new Notification('Timer', { body: `${entry.title || 'Task'} finished` }); } catch (e) {}
          // remove
          const cur = JSON.parse(localStorage.getItem('tr_timers') || '[]').filter(x => x.id !== entry.id);
          localStorage.setItem('tr_timers', JSON.stringify(cur));
          return;
        }
        // schedule
        const id = setTimeout(() => {
          addToast(`Timer finished: ${entry.title || 'Task'}`, { type: 'reminder', duration: 8000 });
          try { if (typeof Notification !== 'undefined' && Notification.permission === 'granted') new Notification('Timer', { body: `${entry.title || 'Task'} finished` }); } catch (e) {}
          // remove from storage
          try {
            const cur = JSON.parse(localStorage.getItem('tr_timers') || '[]').filter(x => x.id !== entry.id);
            localStorage.setItem('tr_timers', JSON.stringify(cur));
          } catch (e) {}
        }, delay);
        // store timeout id on window to avoid GC (not strictly necessary)
        try {
          window.__tr_timer_ids = window.__tr_timer_ids || {};
          window.__tr_timer_ids[entry.id] = id;
        } catch (e) {}
      } catch (e) {
        console.error('Failed to schedule local timer', e);
      }
    };

    // rehydrate existing timers
    try {
      const timers = JSON.parse(localStorage.getItem('tr_timers') || '[]');
      (timers || []).forEach(scheduleEntry);
    } catch (e) {
      // ignore
    }

    const handler = (ev) => {
      const entry = ev?.detail;
      if (entry) scheduleEntry(entry);
    };
    window.addEventListener('tr_timer_added', handler);
    return () => window.removeEventListener('tr_timer_added', handler);
  }, [addToast]);

  // register user room when socket and user become available
  useEffect(() => {
    if (!socket || !user) return;
    try {
      socket.emit('register', user._id || user.id);
    } catch (e) {
      console.error('socket register failed', e);
    }
  }, [socket, user]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};