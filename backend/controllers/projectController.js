import Project from '../models/Project.js';
import Group from '../models/Group.js';
import path from 'path';

export const getGroupProjects = async (req, res) => {
  try {
    const { id } = req.params;
    const group = await Group.findById(id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    if (!group.members.map(m => m.toString()).includes(req.user._id.toString())) return res.status(403).json({ message: 'Not a member of this group' });

    const projects = await Project.find({ groupId: id }).sort({ createdAt: -1 });
    res.status(200).json(projects);
  } catch (err) {
    res.status(500).json({ message: 'Server Error: ' + err.message });
  }
};

export const createProject = async (req, res) => {
  try {
    const { id } = req.params; // group id
    const { name, description } = req.body;
    const group = await Group.findById(id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    if (!group.members.map(m => m.toString()).includes(req.user._id.toString())) return res.status(403).json({ message: 'Not a member of this group' });

    const project = new Project({ groupId: id, name, description: description || '', createdBy: req.user._id });
    const saved = await project.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ message: 'Server Error: ' + err.message });
  }
};

export const uploadProjectFile = async (req, res) => {
  try {
    const { id, projectId } = req.params; // id = groupId
    const group = await Group.findById(id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    if (!group.members.map(m => m.toString()).includes(req.user._id.toString())) return res.status(403).json({ message: 'Not a member of this group' });

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const fileObj = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      url: `/uploads/${req.file.filename}`,
      uploadedBy: req.user._id,
    };

    project.files.push(fileObj);
    const saved = await project.save();
    res.status(201).json({ file: fileObj, project: saved });
  } catch (err) {
    res.status(500).json({ message: 'Server Error: ' + err.message });
  }
};
