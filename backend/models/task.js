import express from 'express';
import { 
    getTasks, 
    createTask, 
    getTaskById, 
    updateTask, 
    deleteTask 
} from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply the 'protect' middleware to all routes in this file
router.use(protect);

// @route   GET /api/tasks & POST /api/tasks
router.route('/')
    .get(getTasks)
    .post(createTask);

// @route   GET /api/tasks/:id & PUT /api/tasks/:id & DELETE /api/tasks/:id
router.route('/:id')
    .get(getTaskById)
    .put(updateTask)
    .delete(deleteTask);

// This is the crucial line that fixes the error
export default router;