import Task from '../models/Task.js';
import { scheduleReminder, cancelReminder } from '../services/reminderService.js';

// --- Helper to emit socket events ---
const emitTaskUpdate = (req, event, data) => {
  if (req.io) {
    req.io.emit(event, data);
  }
};

// @desc    Create a new task
export const createTask = async (req, res) => {
  try {
  const { title, description, status, dueDate, priority, assignee, groupId, timeTaken, timerDuration, timerEnd, reminderTime } = req.body;

    // If groupId is provided, ensure the user is a member of that group
    if (groupId) {
      const Group = (await import('../models/Group.js')).default;
      const group = await Group.findById(groupId);
      if (!group) return res.status(404).json({ message: 'Group not found' });
      if (!group.members.map(m => m.toString()).includes(req.user._id.toString())) {
        return res.status(403).json({ message: 'You are not a member of this group' });
      }
    }

    const task = new Task({
      title,
      description,
      status,
      dueDate,
      priority, // <-- ADDED
  timeTaken: typeof timeTaken !== 'undefined' ? timeTaken : null,
  timerDuration: typeof timerDuration !== 'undefined' ? timerDuration : null,
  timerEnd: timerEnd ? new Date(timerEnd) : null,
      reminderTime: reminderTime ? new Date(reminderTime) : null,
      assignee,
      groupId: groupId || null,
      createdBy: req.user._id,
    });
    const createdTask = await task.save();
    // schedule reminder if provided
    if (createdTask.reminderTime) {
      try { await scheduleReminder(createdTask, req.io); } catch (e) { console.error('Failed to schedule reminder', e); }
    }
    emitTaskUpdate(req, 'TASK_CREATED', createdTask); // <-- SOCKET EMIT
    res.status(201).json(createdTask);
  } catch (error) {
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};

// @desc    Update a task
export const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (task && task.createdBy.toString() === req.user._id.toString()) {
  task.title = req.body.title || task.title;
  task.description = req.body.description ?? task.description; // Allow empty string
  task.status = req.body.status || task.status;
  task.dueDate = req.body.dueDate || task.dueDate;
  task.priority = req.body.priority || task.priority; // <-- ADDED
  if (typeof req.body.timeTaken !== 'undefined') task.timeTaken = req.body.timeTaken;
  if (typeof req.body.timerDuration !== 'undefined') task.timerDuration = req.body.timerDuration;
  if (typeof req.body.timerEnd !== 'undefined') task.timerEnd = req.body.timerEnd ? new Date(req.body.timerEnd) : null;
  task.assignee = req.body.assignee || task.assignee;
    // reminder handling
    if (typeof req.body.reminderTime !== 'undefined') {
      task.reminderTime = req.body.reminderTime ? new Date(req.body.reminderTime) : null;
      task.reminderSent = false;
      if (task.reminderTime) {
        try { await scheduleReminder(task, req.io); } catch (e) { console.error('Failed to schedule reminder', e); }
      } else {
        cancelReminder(task._id);
      }
    }
      const updatedTask = await task.save();
      emitTaskUpdate(req, 'TASK_UPDATED', updatedTask); // <-- SOCKET EMIT
      res.status(200).json(updatedTask);
    } else {
      res.status(404).json({ message: 'Task not found or you do not have permission' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};

// @desc    Delete a task
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (task && task.createdBy.toString() === req.user._id.toString()) {
      await Task.deleteOne({ _id: req.params.id });
      emitTaskUpdate(req, 'TASK_DELETED', { taskId: req.params.id }); // <-- SOCKET EMIT
      res.status(200).json({ message: 'Task removed' });
    } else {
      res.status(404).json({ message: 'Task not found or you do not have permission' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};

// --- Other functions (getTasks, getTaskById) remain the same ---
export const getTasks = async (req, res) => {
  try {
    // If a groupId is provided, ensure membership and return group tasks
    const { groupId } = req.query;
    if (groupId) {
      const Group = (await import('../models/Group.js')).default;
      const group = await Group.findById(groupId);
      if (!group) return res.status(404).json({ message: 'Group not found' });
      if (!group.members.map(m => m.toString()).includes(req.user._id.toString())) {
        return res.status(403).json({ message: 'You are not a member of this group' });
      }
      const tasks = await Task.find({ groupId }).sort({ createdAt: -1 });
      return res.status(200).json(tasks);
    }

    // Otherwise return personal tasks created by the user
    const tasks = await Task.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};

export const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (task) {
      res.status(200).json(task);
    } else {
      res.status(404).json({ message: 'Task not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};