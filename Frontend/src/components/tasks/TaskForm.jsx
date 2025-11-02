import React, { useState } from 'react';
import Input from '../common/Input';
import Button from '../common/Button';
import { useMode } from '../../context/ModeContext';
import { useToast } from '../../context/ToastContext';

const TaskForm = ({ onSubmit, onCancel, initialData = {} }) => {
  const [title, setTitle] = useState(initialData.title || '');
  const [description, setDescription] = useState(initialData.description || '');
  const [dueDate, setDueDate] = useState(initialData.dueDate?.split('T')[0] || '');
  const [time, setTime] = useState(initialData.dueDate ? (initialData.dueDate.split('T')[1]?.slice(0,5) || '') : '');
  const [difficulty, setDifficulty] = useState(initialData.difficulty || 'Medium');
  const [timeTaken, setTimeTaken] = useState(initialData.timeTaken || '');
  // timer inputs (hours, minutes, seconds)
  const initialTimer = initialData.timerDuration || 0;
  const initialHours = Math.floor(initialTimer / 3600);
  const initialMinutes = Math.floor((initialTimer % 3600) / 60);
  const initialSeconds = initialTimer % 60;
  const [hours, setHours] = useState(initialHours);
  const [minutes, setMinutes] = useState(initialMinutes);
  const [seconds, setSeconds] = useState(initialSeconds);
  const { mode } = useMode();
  const { addToast } = useToast();

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!title || title.trim() === '') {
      addToast('Please enter a task title', { duration: 3000 });
      return;
    }
    
    // combine date and time into ISO if provided
    let due = null;
    if (dueDate) {
      if (time) {
        try {
          due = new Date(`${dueDate}T${time}`).toISOString();
        } catch (err) {
          // fallback: send date only
          due = new Date(dueDate).toISOString();
        }
      } else {
        due = new Date(dueDate).toISOString();
      }
    }

    const timerDuration = Number(hours || 0) * 3600 + Number(minutes || 0) * 60 + Number(seconds || 0);
    // Use timerDuration as a relative alarm (seconds)

    onSubmit({ 
      title, 
      description, 
      dueDate: due, 
      difficulty, 
      timeTaken: timeTaken !== '' ? Number(timeTaken) : undefined, 
      timerDuration: timerDuration || undefined 
    });
    // show confirmation toast for relative timer if provided and schedule a local alarm
    try {
      if (timerDuration && timerDuration > 0) {
        const human = `${Math.floor(timerDuration/3600)}h ${Math.floor((timerDuration%3600)/60)}m ${timerDuration%60}s`;
        addToast(`Timer set: ${human}`, { duration: 4000 });
        const when = Date.now() + timerDuration * 1000;
        const delay = when - Date.now();
        const MAX_DELAY = 7 * 24 * 3600 * 1000; // 7 days
        if (typeof Notification !== 'undefined' && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
          try { Notification.requestPermission(); } catch (e) { }
        }
        if (delay > 0 && delay <= MAX_DELAY) {
          // persist timer to localStorage so it survives reloads
          try {
            const timers = JSON.parse(localStorage.getItem('tr_timers') || '[]');
            const id = `t_${Date.now()}_${Math.floor(Math.random()*10000)}`;
            const entry = { id, title: title || 'Task', description: description || '', endTs: when };
            timers.push(entry);
            localStorage.setItem('tr_timers', JSON.stringify(timers));
            // notify the app that a timer was added so rehydration logic can schedule it
            try { window.dispatchEvent(new CustomEvent('tr_timer_added', { detail: entry })); } catch(e) {}
            // immediate schedule as well (SocketContext will also schedule on event)
            setTimeout(() => {
              // remove from storage
              try {
                const cur = JSON.parse(localStorage.getItem('tr_timers') || '[]').filter(x => x.id !== entry.id);
                localStorage.setItem('tr_timers', JSON.stringify(cur));
              } catch (e) {}
              addToast(`Timer finished: ${title || 'Task'}`, { type: 'reminder', duration: 8000 });
              try { if (typeof Notification !== 'undefined' && Notification.permission === 'granted') new Notification('Timer', { body: `${title || 'Task'} finished` }); } catch (e) {}
            }, delay);
          } catch (e) {
            // if localStorage fails, fallback to immediate setTimeout without persistence
            setTimeout(() => {
              addToast(`Timer finished: ${title || 'Task'}`, { type: 'reminder', duration: 8000 });
              try { if (typeof Notification !== 'undefined' && Notification.permission === 'granted') new Notification('Timer', { body: `${title || 'Task'} finished` }); } catch (e) {}
            }, delay);
          }
        }
      }
    } catch (e) {
      // ignore
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Task Title"
        id="title"
        value={title}
        autoFocus
        onChange={(e) => setTitle(e.target.value)}
        placeholder="e.g., Design the landing page"
        required
      />
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows="3"
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Add more details..."
        ></textarea>
      </div>
      <Input
        label="Due Date"
        id="dueDate"
        type="date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
      />

      {mode === 'personal' && (
        <div>
          <label htmlFor="time" className="block text-sm font-medium text-gray-700 mb-1">Time (optional)</label>
          <input
            id="time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      )}

      <div>
        <label htmlFor="difficulty" className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
        <select
          id="difficulty"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option>Easy</option>
          <option>Medium</option>
          <option>Hard</option>
        </select>
      </div>
      <div>
        <label htmlFor="timeTaken" className="block text-sm font-medium text-gray-700 mb-1">Time Taken (mins, optional)</label>
        <input
          id="timeTaken"
          type="number"
          min="0"
          value={timeTaken}
          onChange={(e) => setTimeTaken(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., 45"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-800 mb-2">Focus Timer (H:M:S, optional)</label>
        <div className="flex gap-2">
          <input 
            type="number" 
            min="0" 
            value={hours} 
            onChange={(e) => setHours(Number(e.target.value || 0))} 
            className="w-20 px-3 py-2 border border-gray-300 rounded-md text-black focus:ring-2 focus:ring-blue-500" 
            placeholder="HH" 
          />
          <span className="flex items-center text-gray-500">:</span>
          <input 
            type="number" 
            min="0" 
            max="59" 
            value={minutes} 
            onChange={(e) => setMinutes(Number(e.target.value || 0))} 
            className="w-20 px-3 py-2 border border-gray-300 rounded-md text-black focus:ring-2 focus:ring-blue-500" 
            placeholder="MM" 
          />
          <span className="flex items-center text-gray-500">:</span>
          <input 
            type="number" 
            min="0" 
            max="59" 
            value={seconds} 
            onChange={(e) => setSeconds(Number(e.target.value || 0))} 
            className="w-20 px-3 py-2 border border-gray-300 rounded-md text-black focus:ring-2 focus:ring-blue-500" 
            placeholder="SS" 
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">Set a countdown timer to track focus time for this task</p>
      </div>
      <div className="flex justify-end space-x-3">
        <Button onClick={onCancel} variant="secondary">
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          Save Task
        </Button>
      </div>
    </form>
  );
};

export default TaskForm;