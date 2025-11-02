import Group from '../models/Group.js';
import User from '../models/User.js';
import { sendNotificationEmail } from '../services/emailService.js';

// Create a new group
export const createGroup = async (req, res) => {
  try {
    const { name, description } = req.body;
    const group = new Group({ name, description, owner: req.user._id, members: [req.user._id] });
    const created = await group.save();
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ message: 'Server Error: ' + err.message });
  }
};

// Get groups the user belongs to
export const getUserGroups = async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user._id }).populate('owner', 'username email');
    res.status(200).json(groups);
  } catch (err) {
    res.status(500).json({ message: 'Server Error: ' + err.message });
  }
};

// Add a member to the group (owner only)
export const addMember = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    if (group.owner.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Only owner can add members' });

    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!group.members.includes(userId)) {
      group.members.push(userId);
      await group.save();
    }
    res.status(200).json(group);
  } catch (err) {
    res.status(500).json({ message: 'Server Error: ' + err.message });
  }
};

// Invite a user by email to the group (owner only)
export const inviteByEmail = async (req, res) => {
  try {
    // Debug logs to help diagnose 404/route issues when front-end calls /invite
    console.log('InviteByEmail: received request', {
      path: req.originalUrl,
      method: req.method,
      params: req.params,
      body: req.body,
      userId: req.user ? req.user._id : null,
    });

    const { id } = req.params;
    const { email } = req.body;
    if (!email || !email.includes('@')) return res.status(400).json({ message: 'Valid email is required' });

    const group = await Group.findById(id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    if (group.owner.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Only owner can invite members' });

    // check if user exists
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      // add directly if not already a member
      if (!group.members.map(m => m.toString()).includes(existing._id.toString())) {
        group.members.push(existing._id);
        await group.save();
      }
      // notify via email (await and capture failures)
      const subject = `You've been added to group: ${group.name}`;
      const text = `Hi ${existing.username || ''},\n\nYou were added to the group "${group.name}" on TaskRelay. Open the app to see the group.`;
      try {
        const r = await sendNotificationEmail(existing.email, subject, text, `<p>${text}</p>`);
        return res.status(200).json({ message: 'User added to group', email: r });
      } catch (e) {
        console.error('Failed to send addition email:', e);
        return res.status(200).json({ message: 'User added to group', emailError: String(e?.message || e) });
      }
    }

    // otherwise add to pending invites
    const normalized = email.toLowerCase().trim();
    if (!group.pendingInvites) group.pendingInvites = [];
    if (!group.pendingInvites.includes(normalized)) {
      group.pendingInvites.push(normalized);
      await group.save();
    }

    // send invite email with a signup link containing groupId
    const signupUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/signup?inviteGroup=${group._id}`;
    const subject = `You're invited to join group: ${group.name}`;
    const text = `Hi,\n\nYou've been invited to join the TaskRelay group "${group.name}". Create an account or login and follow the link to join: ${signupUrl}`;
    try {
      const r = await sendNotificationEmail(normalized, subject, text, `<p>${text}</p>`);
      res.status(201).json({ message: 'Invitation sent', email: r });
    } catch (e) {
      console.error('Failed to send invite email:', e);
      // still return success because we saved pendingInvites; but surface error
      res.status(201).json({ message: 'Invitation saved (email failed)', emailError: String(e?.message || e) });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server Error: ' + err.message });
  }
};

// Remove member (owner only)
export const removeMember = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    if (group.owner.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Only owner can remove members' });

    const { userId } = req.body;
    group.members = group.members.filter(m => m.toString() !== userId);
    await group.save();
    res.status(200).json(group);
  } catch (err) {
    res.status(500).json({ message: 'Server Error: ' + err.message });
  }
};

export const getGroupById = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id).populate('members', 'username email').populate('owner', 'username email');
    if (!group) return res.status(404).json({ message: 'Group not found' });
    // Ensure requester is a member
    if (!group.members.map(m => m._id.toString()).includes(req.user._id.toString())) return res.status(403).json({ message: 'Not a member of this group' });
    res.status(200).json(group);
  } catch (err) {
    res.status(500).json({ message: 'Server Error: ' + err.message });
  }
};

// Update group (owner only)
export const updateGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    if (group.owner.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Only owner can update group' });

    const { name, description } = req.body;
    if (name) group.name = name;
    if (typeof description !== 'undefined') group.description = description;
    const updated = await group.save();
    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Server Error: ' + err.message });
  }
};

// Delete group (owner only)
export const deleteGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    if (group.owner.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Only owner can delete group' });

    await Group.deleteOne({ _id: group._id });
    res.status(200).json({ message: 'Group deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server Error: ' + err.message });
  }
};
