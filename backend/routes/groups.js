import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { createGroup, getUserGroups, addMember, removeMember, getGroupById, updateGroup, deleteGroup, inviteByEmail } from '../controllers/groupController.js';
import { getGroupMessages, postGroupMessage, markMessageSeen, resolveMessage } from '../controllers/messageController.js';
import { getGroupProjects, createProject, uploadProjectFile } from '../controllers/projectController.js';
import multer from 'multer';

// simple disk storage for uploads (uploads/ folder at backend root)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}_${file.originalname.replace(/\s+/g, '_')}`),
});
const upload = multer({ storage });

const router = express.Router();

router.use(protect);

router.route('/')
  .post(createGroup)
  .get(getUserGroups);

router.route('/:id')
  .get(getGroupById)
  .put(updateGroup)
  .delete(deleteGroup);

router.route('/:id/messages')
  .get(getGroupMessages)
  .post(postGroupMessage);

router.post('/:id/messages/:messageId/seen', markMessageSeen);
router.post('/:id/messages/:messageId/resolve', resolveMessage);

// Projects
router.route('/:id/projects')
  .get(getGroupProjects)
  .post(createProject);

router.post('/:id/projects/:projectId/files', upload.single('file'), uploadProjectFile);

router.route('/:id/members')
  .post(addMember)
  .delete(removeMember);

// Invite by email (owner only)
router.post('/:id/invite', inviteByEmail);

export default router;
