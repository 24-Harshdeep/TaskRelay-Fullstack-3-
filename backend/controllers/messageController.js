import Message from '../models/Message.js';
import Group from '../models/Group.js';

// GET /api/groups/:id/messages
export const getGroupMessages = async (req, res) => {
  try {
    const { id } = req.params;
    const group = await Group.findById(id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    // ensure requester is a member
    if (!group.members.map(m => m.toString()).includes(req.user._id.toString())) return res.status(403).json({ message: 'Not a member of this group' });

    const messages = await Message.find({ groupId: id }).sort({ createdAt: 1 });
    res.status(200).json(messages);
  } catch (err) {
    res.status(500).json({ message: 'Server Error: ' + err.message });
  }
};

// POST /api/groups/:id/messages
export const postGroupMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { text, type } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ message: 'Text is required' });

    const group = await Group.findById(id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    if (!group.members.map(m => m.toString()).includes(req.user._id.toString())) return res.status(403).json({ message: 'Not a member of this group' });

    const msg = new Message({ groupId: id, user: req.user._id, username: req.user.username || req.user.email, text: text.trim(), type: type || 'message' });
    const saved = await msg.save();

    // emit to socket room if available
    if (req.io) {
      try {
        req.io.to(id).emit('chat_message', saved);
      } catch (e) {
        console.error('Failed to emit chat_message', e);
      }
    }

    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ message: 'Server Error: ' + err.message });
  }
};

// POST /api/groups/:id/messages/:messageId/seen
export const markMessageSeen = async (req, res) => {
  try {
    const { id, messageId } = req.params;
    const group = await Group.findById(id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    if (!group.members.map(m => m.toString()).includes(req.user._id.toString())) return res.status(403).json({ message: 'Not a member of this group' });

    const msg = await Message.findById(messageId);
    if (!msg) return res.status(404).json({ message: 'Message not found' });

    const me = req.user._id.toString();
    if (!msg.seenBy || !msg.seenBy.map(s => s.toString()).includes(me)) {
      msg.seenBy = msg.seenBy || [];
      msg.seenBy.push(req.user._id);
      await msg.save();

      if (req.io) {
        try { req.io.to(id).emit('message_seen', msg); } catch (e) { console.error('emit message_seen failed', e); }
      }
    }

    res.status(200).json(msg);
  } catch (err) {
    res.status(500).json({ message: 'Server Error: ' + err.message });
  }
};

// POST /api/groups/:id/messages/:messageId/resolve
export const resolveMessage = async (req, res) => {
  try {
    const { id, messageId } = req.params;
    const group = await Group.findById(id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    if (!group.members.map(m => m.toString()).includes(req.user._id.toString())) return res.status(403).json({ message: 'Not a member of this group' });

    const msg = await Message.findById(messageId);
    if (!msg) return res.status(404).json({ message: 'Message not found' });

    msg.resolved = true;
    msg.resolvedBy = req.user._id;
    msg.resolvedAt = new Date();
    await msg.save();

    if (req.io) {
      try { req.io.to(id).emit('message_resolved', msg); } catch (e) { console.error('emit message_resolved failed', e); }
    }

    res.status(200).json(msg);
  } catch (err) {
    res.status(500).json({ message: 'Server Error: ' + err.message });
  }
};
