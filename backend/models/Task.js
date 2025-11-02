import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  status: { type: String, enum: ['To Do', 'In Progress', 'Done'], default: 'To Do' },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  dueDate: { type: Date },
  reminderTime: { type: Date, default: null }, // when to remind user
  reminderSent: { type: Boolean, default: false },
  timeTaken: { type: Number, default: null }, // minutes spent to finish the task
  assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  timerDuration: { type: Number, default: null }, // seconds for focus timer
  timerEnd: { type: Date, default: null },
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
}, { timestamps: true });

const Task = mongoose.model('Task', taskSchema);
export default Task;
