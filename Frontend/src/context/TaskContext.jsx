// src/context/TaskContext.jsx (CORRECTED LOGIC TEMPLATE)

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext'; // <-- IMPORT THE AUTH HOOK
import { useMode } from './ModeContext';
import * as taskApi from '../api/tasks'; // Assuming your API functions are here

export const TaskContext = createContext();

export const useTasks = () => useContext(TaskContext);

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth(); // <-- GET THE USER FROM THE AUTH CONTEXT
  const { mode, isGroup, currentGroupId } = useMode();

  const fetchTasks = useCallback(async () => {
    // --- CRITICAL FIX: Only fetch if the user exists ---
    if (!user) {
      setTasks([]); // If no user, ensure tasks are cleared
      return;
    }
    // --- END OF FIX ---

    console.log("TaskProvider: User found, attempting to fetch tasks...");
    setLoading(true);
    try {
  const fetchedTasks = await taskApi.getAllTasks(isGroup && currentGroupId ? { groupId: currentGroupId } : {}); // Your API call
      // Filter out any demo/static tasks if present (defensive)
      const cleaned = (fetchedTasks || []).filter(t => !t.__demo);
      setTasks(cleaned);
      console.log("TaskProvider: Tasks fetched successfully.");
    } catch (error) {
      console.error("TaskProvider: Failed to fetch tasks.", error);
      // If fetching from backend fails, try loading tasks from localStorage so the app
      // can still show tasks that were created while offline or when backend is down.
      try {
        const stored = localStorage.getItem('tr_tasks');
        if (stored) {
          setTasks(JSON.parse(stored));
          console.log('TaskProvider: Loaded tasks from localStorage fallback.');
        } else {
          setTasks([]);
        }
      } catch (e) {
        console.error('TaskProvider: Failed to load tasks from localStorage', e);
        setTasks([]);
      }
    } finally {
      setLoading(false);
    }
  }, [user, isGroup, currentGroupId]); // <-- The fetch operation now DEPENDS on the user and mode/group selection

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // listen for external events to refresh tasks (e.g., after Clear Personal)
  useEffect(() => {
    const handler = () => fetchTasks();
    window.addEventListener('tr_tasks_cleared', handler);
    return () => window.removeEventListener('tr_tasks_cleared', handler);
  }, [fetchTasks]);

  // Development/local fallback: when there's no user and no tasks loaded,
  // NOTE: Removed demo seeding so personal mode will not show static demo tasks.
  // If you want offline/local demo tasks, consider enabling them behind a dev flag.

  // You can add other functions here like addTask, updateTask, etc.
  // Add task helper: creates a task via API and updates local state
  const addTask = async (taskData) => {
    // Optimistic create: add a temporary task immediately for snappy UI,
    // then attempt to persist to server and replace the temp with the server-created task.
    const tempId = `local-${Date.now()}`;
    const localTask = {
      id: tempId,
      ...taskData,
      status: taskData.status || 'To Do',
      priority: taskData.difficulty || taskData.priority || 'Medium',
      createdAt: new Date().toISOString(),
      syncPending: true,
    };

    // Show immediately
    setTasks((prev) => [localTask, ...prev]);

    // If not authenticated, keep it local
    if (!user) return localTask;

    // Try to persist in background
    (async () => {
      try {
        const payload = {
          title: taskData.title,
          description: taskData.description,
          dueDate: taskData.dueDate,
          status: taskData.status || 'To Do',
          priority: taskData.difficulty || taskData.priority || 'Medium',
          groupId: taskData.groupId || null,
          timeTaken: typeof taskData.timeTaken !== 'undefined' ? taskData.timeTaken : undefined,
          timerDuration: typeof taskData.timerDuration !== 'undefined' ? taskData.timerDuration : undefined,
        };
        const created = await taskApi.createTask(payload);
        // preserve difficulty on the created object for UI
        if (taskData.difficulty) created.difficulty = taskData.difficulty;

        // Replace temp task with server task
        setTasks((prev) => prev.map((t) => (String(t.id) === String(tempId) ? created : t)));
      } catch (err) {
        console.error('TaskProvider: background create failed, leaving task local and marked syncPending', err);
        // ensure temp remains marked syncPending
        setTasks((prev) => prev.map((t) => (String(t.id) === String(tempId) ? { ...t, syncPending: true } : t)));
      }
    })();

    return localTask;
  };

  // Persist tasks to localStorage on change so offline-created tasks survive reloads
  useEffect(() => {
    try {
      localStorage.setItem('tr_tasks', JSON.stringify(tasks));
    } catch (e) {
      // ignore quota errors
    }
  }, [tasks]);

  // Background sync worker: periodically try to sync local tasks that are pending
  useEffect(() => {
    let mounted = true;
    const trySync = async () => {
      if (!user) return;
      const pending = tasks.filter(t => t.syncPending || String(t.id || '').startsWith('local-'));
      for (const t of pending) {
        // attempt to sync
        try {
          const payload = {
            title: t.title,
            description: t.description,
            dueDate: t.dueDate,
            status: t.status || 'To Do',
            priority: t.priority || t.difficulty || 'Medium',
            groupId: t.groupId || null,
          };
          const created = await taskApi.createTask(payload);
          if (!mounted) return;
          // replace local with server version
          setTasks((prev) => prev.map(x => (String(x.id || x._id) === String(t.id || t._id) ? ({ ...created, difficulty: x.difficulty }) : x)));
        } catch (err) {
          // keep pending; will retry later
          console.debug('TaskProvider: background sync attempt failed for', t.id || t._id, err?.message || err);
        }
      }
    };

    // try immediately then every 15 seconds
    const id = setInterval(trySync, 15000);
    // run once now
    trySync();
    return () => { mounted = false; clearInterval(id); };
  }, [tasks, user]);

  const value = { tasks, loading, fetchTasks, addTask };
  // Update task (optimistic). updateData may contain { status, title, description, priority, dueDate }
  const updateTask = async (taskId, updateData) => {
    let target;
    // Optimistically update local state
    setTasks((prev) => prev.map((t) => {
      const tId = String(t._id || t.id || '');
      const match = String(taskId) === tId;
      if (match) {
        target = { ...t, ...updateData };
        return target;
      }
      return t;
    }));

    if (!target) return null;

    // If the task is local-only (no _id) just mark it pending
    const targetIdStr = String(target._id || target.id || '');
    if (!target._id || targetIdStr.startsWith('local')) {
      setTasks((prev) => prev.map((t) => {
        const tId = String(t._id || t.id || '');
        return tId === String(taskId) ? { ...t, ...updateData, syncPending: true } : t;
      }));
      return { ...target, syncPending: true };
    }

    try {
      const updated = await taskApi.updateTask(target._id, updateData);
      // preserve client-side difficulty flag if present
      setTasks((prev) => prev.map((t) => {
        const tId = String(t._id || t.id || '');
        if (tId === String(taskId)) {
          return { ...(updated || {}), difficulty: t.difficulty || updated.priority };
        }
        return t;
      }));
      return updated;
    } catch (err) {
      console.error('TaskProvider: updateTask failed, marking syncPending', err);
      setTasks((prev) => prev.map((t) => {
        const tId = String(t._id || t.id || '');
        return tId === String(taskId) ? { ...t, ...updateData, syncPending: true } : t;
      }));
      return { ...target, syncPending: true };
    }
  };

  // expose updateTask
  value.updateTask = updateTask;
  // Delete task (optimistic): remove locally then call API, restore on failure
  const deleteTask = async (taskId) => {
    let removed = null;
    setTasks((prev) => {
      const next = [];
      for (const t of prev) {
        const tId = String(t._id || t.id || '');
        if (tId === String(taskId)) {
          removed = t;
        } else next.push(t);
      }
      return next;
    });

    // If task was local-only, just return
    if (!removed || String(removed.id || '').startsWith('local')) return removed;

    try {
      await taskApi.deleteTask(removed._id || removed.id);
      return removed;
    } catch (err) {
      // restore on failure
      setTasks((prev) => [removed, ...prev]);
      console.error('TaskProvider: deleteTask failed, restored locally', err);
      throw err;
    }
  };
  value.deleteTask = deleteTask;

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
};