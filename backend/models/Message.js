import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  username: { type: String },
  text: { type: String, required: true },
  type: { type: String, enum: ['update', 'query', 'message', 'standup'], default: 'message' },
  // users who have seen this message
  seenBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  // query resolution tracking
  resolved: { type: Boolean, default: false },
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolvedAt: { type: Date },
}, { timestamps: true });

const Message = mongoose.model('Message', messageSchema);
export default Message;
