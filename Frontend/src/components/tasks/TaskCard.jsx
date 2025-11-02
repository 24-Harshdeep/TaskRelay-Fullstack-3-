// src/components/dashboard/TaskCard.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useTasks } from '../../hooks/useTasks';
import { useToast } from '../../context/ToastContext';

const TaskCard = React.forwardRef(({ task, draggableProps = {}, dragHandleProps = {}, className = '' }, ref) => {
  const { deleteTask, updateTask } = useTasks();
  const [deleting, setDeleting] = useState(false);
  const mouseDownPos = useRef(null);
  const [isFocusing, setIsFocusing] = useState(false);
  const [remaining, setRemaining] = useState(null); // seconds
  const [showFocusChooser, setShowFocusChooser] = useState(false);
  const [focusType, setFocusType] = useState('Deep Work');
  const intervalRef = useRef(null);
  const notifiedRef = useRef(false);
  const { addToast } = useToast();

  // initialize remaining timer from localStorage or task.timerEnd
  useEffect(() => {
    const key = `focus_${task._id || task.id}`;
    const stored = localStorage.getItem(key);
    let endTs = null;
    if (stored) {
      endTs = Number(stored);
    } else if (task.timerEnd) {
      endTs = new Date(task.timerEnd).getTime();
    }
    // restore focus type if present
    try {
      const tKey = `focus_${task._id || task.id}_type`;
      const storedType = localStorage.getItem(tKey);
      if (storedType) setFocusType(storedType);
    } catch (e) {}
    if (endTs) {
      const rem = Math.max(0, Math.ceil((endTs - Date.now()) / 1000));
      setRemaining(rem);
      if (rem > 0) {
        setIsFocusing(true);
      }
    }
    return () => {};
  }, [task]);

  useEffect(() => {
    if (isFocusing && remaining !== null) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => {
        setRemaining((r) => {
          const next = r - 1;
          if (next <= 0) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
            setIsFocusing(false);
            // completion toast
            addToast(`Focus complete: ${task.title}`);
            // cleanup localStorage
            const key = `focus_${task._id || task.id}`;
            localStorage.removeItem(key);
            return 0;
          }
          // notify at 5 minutes left (300 seconds)
          if (next === 300 && !notifiedRef.current) {
            addToast(`5 minutes left on: ${task.title}`);
            notifiedRef.current = true;
          }
          return next;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isFocusing, remaining, addToast, task]);

  const formatHMS = (secs) => {
    if (secs == null) return '';
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
  };

  const startFocus = () => {
    const duration = task.timerDuration || 0;
    if (!duration || duration <= 0) return addToast('No focus duration set for this task');
    // show chooser to pick focus type before starting
    setShowFocusChooser(true);
  };

  const confirmStartFocus = (chosenType) => {
    const duration = task.timerDuration || 0;
    const endTs = Date.now() + duration * 1000;
    localStorage.setItem(`focus_${task._id || task.id}`, String(endTs));
    try { localStorage.setItem(`focus_${task._id || task.id}_type`, chosenType); } catch(e) {}
    setRemaining(duration);
    setIsFocusing(true);
    notifiedRef.current = false;
    setShowFocusChooser(false);
    setFocusType(chosenType);
    addToast(`Focus started: ${task.title} — ${chosenType}`);
  };

  const stopFocus = () => {
    setIsFocusing(false);
    setRemaining(null);
    const key = `focus_${task._id || task.id}`;
    localStorage.removeItem(key);
    addToast(`Focus stopped: ${task.title}`);
  };

  const handleDelete = async (e) => {
    // Prevent drag event from firing
    e.stopPropagation();
    
    if (!confirm('Delete this task?')) return;
    setDeleting(true);
    try {
      await deleteTask(task._id || task.id);
    } catch (err) {
      alert('Failed to delete task. See console for details.');
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // merge handlers with provided draggableProps without losing them
  const mergedDraggable = {
    ...draggableProps,
    onMouseDown: (e) => {
      mouseDownPos.current = { x: e.clientX, y: e.clientY };
      if (draggableProps.onMouseDown) draggableProps.onMouseDown(e);
    },
    onClick: async (e) => {
      if (draggableProps.onClick) draggableProps.onClick(e);
      // ignore clicks that were actually drags (moved > 6px)
      const md = mouseDownPos.current;
      if (md) {
        const dx = Math.abs((e.clientX || 0) - md.x);
        const dy = Math.abs((e.clientY || 0) - md.y);
        if (dx > 6 || dy > 6) return;
      }
      // Ask user for new status
      const input = prompt('Set status: To Do, In Progress, Done', task.status || 'To Do');
      if (!input) return;
      const newStatus = ['To Do', 'In Progress', 'Done'].includes(input) ? input : null;
      if (!newStatus) return alert('Invalid status');
      if (newStatus === task.status) return;
      try {
        await updateTask(task._id || task.id, { status: newStatus });
      } catch (err) {
        console.error('Failed to update status via click', err);
        alert('Failed to update task status.');
      }
    }
  };

  return (
    <div
      ref={ref}
      {...mergedDraggable}
      {...dragHandleProps}
      className={`group bg-white p-5 rounded-xl border-2 border-gray-200 shadow-md hover:shadow-xl hover:border-indigo-300 transition-all duration-200 cursor-grab active:cursor-grabbing hover:scale-[1.02] ${className}`}
    >
      {/* Task Title with icon */}
      <div className="flex items-start gap-2 mb-3">
        <span className="text-gray-400 mt-0.5">📋</span>
        <h4 className="text-sm font-bold text-gray-900 leading-snug flex-1">
          {task.title}
        </h4>
      </div>

      {/* Priority Badge & Metadata */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span
          className={`px-3 py-1 text-xs font-bold rounded-full shadow-sm ${
            task.priority === 'High'
              ? 'text-red-700 bg-red-100 ring-2 ring-red-200'
              : task.priority === 'Medium'
              ? 'text-amber-700 bg-amber-100 ring-2 ring-amber-200'
              : 'text-emerald-700 bg-emerald-100 ring-2 ring-emerald-200'
          }`}
        >
          {task.priority}
        </span>

        {/* Due Date */}
        {task.dueDate && (
          <span className="text-xs text-gray-600 flex items-center gap-1 px-2 py-1 bg-gray-100 rounded-md">
            📅 {formatDate(task.dueDate)}
          </span>
        )}
        {task.timeTaken != null && (
          <span className="text-xs text-gray-600 flex items-center gap-1 px-2 py-1 bg-blue-50 rounded-md">
            ⏱ {task.timeTaken}m
          </span>
        )}
        {task.timerDuration != null && (
          <span className="text-xs text-gray-600 flex items-center gap-1 px-2 py-1 bg-purple-50 rounded-md">
            ⏳ {formatHMS(task.timerDuration)}
          </span>
        )}
      </div>

      {/* Timer Display (if focusing) */}
      {isFocusing && remaining != null && (
        <div className="mb-3 p-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-indigo-700">⏱ Focus Time</span>
            <span className="text-sm font-mono font-bold text-indigo-900">{formatHMS(remaining)}</span>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div className="flex gap-2">
          {isFocusing ? (
            <button 
              onClick={stopFocus} 
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors shadow-sm"
            >
              ⏸ Stop
            </button>
          ) : (
            <button 
              onClick={startFocus} 
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition-colors shadow-sm"
            >
              ▶ Focus
            </button>
          )}
        </div>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg text-gray-600 hover:bg-red-50 hover:text-red-700 transition-colors"
        >
          {deleting ? '...' : '🗑'}
        </button>
      </div>

      {/* Focus chooser modal (inline) */}
      {showFocusChooser && (
        <div className="mt-4 p-4 border-2 border-indigo-200 rounded-xl bg-gradient-to-br from-white to-indigo-50 shadow-lg animate-in fade-in duration-200">
          <div className="text-sm font-bold mb-3 text-indigo-900">🎯 Configure Focus Session</div>
          
          <div className="mb-4">
            <div className="text-xs font-semibold mb-2 text-gray-700">Focus Type</div>
            <div className="grid grid-cols-2 gap-2">
              {['Deep Work','Shallow Work','Meeting','Learning','Other'].map((opt) => (
                <label key={opt} className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 cursor-pointer transition-all ${focusType===opt ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 bg-white hover:border-indigo-300'}`}>
                  <input type="radio" name={`focus_type_${task._id || task.id}`} value={opt} checked={focusType===opt} onChange={() => setFocusType(opt)} className="text-indigo-600" />
                  <span className="text-xs font-medium">{opt}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-indigo-100">
            <button 
              onClick={() => setShowFocusChooser(false)} 
              className="text-xs font-semibold px-4 py-2 rounded-lg border-2 border-gray-300 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={() => confirmStartFocus(focusType)} 
              className="text-xs font-semibold px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:from-indigo-600 hover:to-purple-600 shadow-md transition-all"
            >
              Start Focus
            </button>
          </div>
        </div>
      )}
    </div>
  );
});

TaskCard.displayName = 'TaskCard';

export default TaskCard;