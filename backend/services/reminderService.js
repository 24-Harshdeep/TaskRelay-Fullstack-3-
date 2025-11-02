import Task from '../models/Task.js';
import User from '../models/User.js';
import { sendNotificationEmail } from './emailService.js';

const timeouts = new Map();

const scheduleForTask = async (task, io) => {
  if (!task || !task._id) return;
  // choose recipient: assignee if set, otherwise creator
  const userId = task.assignee ? String(task.assignee) : String(task.createdBy);
  if (!userId || !task.reminderTime) return;

  const when = new Date(task.reminderTime).getTime();
  const now = Date.now();
  const delay = when - now;
  // if already sent or reminderTime in the past, send immediately
  if (task.reminderSent) return;
  if (delay <= 0) {
    await triggerReminder(task, io, userId);
    return;
  }

  // clear existing timeout if present
  if (timeouts.has(String(task._id))) {
    clearTimeout(timeouts.get(String(task._id)));
  }

  const t = setTimeout(async () => {
    await triggerReminder(task, io, userId);
    timeouts.delete(String(task._id));
  }, delay);
  timeouts.set(String(task._id), t);
};

const triggerReminder = async (task, io, userId) => {
  try {
    // emit socket to user room if available
    if (io && userId) {
      io.to(`user_${userId}`).emit('task_reminder', {
        taskId: task._id,
        title: task.title,
        dueDate: task.dueDate,
        reminderTime: task.reminderTime,
        message: `Reminder: ${task.title} is due ${task.dueDate ? new Date(task.dueDate).toLocaleString() : ''}`,
      });
    }

    // send an email if we have the user's email
    const user = await User.findById(userId);
    if (user && user.email) {
      const subject = `Reminder: ${task.title}`;
      const text = `Hi ${user.username || ''},\n\nThis is a reminder for your task "${task.title}" scheduled at ${new Date(task.reminderTime).toLocaleString()}.`;
      await sendNotificationEmail(user.email, subject, text, `<p>${text}</p>`);
    }

    // mark task as reminderSent
    await Task.findByIdAndUpdate(task._id, { reminderSent: true });
  } catch (err) {
    console.error('reminder: failed to trigger', err);
  }
};

export const scheduleReminder = async (task, io) => {
  try {
    await scheduleForTask(task, io);
  } catch (err) {
    console.error('scheduleReminder error', err);
  }
};

export const cancelReminder = (taskId) => {
  const key = String(taskId);
  if (timeouts.has(key)) {
    clearTimeout(timeouts.get(key));
    timeouts.delete(key);
  }
};

export const initReminders = async (io) => {
  try {
    const now = new Date();
    const tasks = await Task.find({ reminderTime: { $gt: now }, reminderSent: false });
    for (const t of tasks) {
      scheduleForTask(t, io);
    }
    console.log(`Reminders initialized for ${tasks.length} tasks`);
  } catch (err) {
    console.error('initReminders error', err);
  }
};

export default {
  scheduleReminder,
  cancelReminder,
  initReminders,
};
