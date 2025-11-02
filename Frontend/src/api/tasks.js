// src/api/tasks.js (IMPROVED ERROR LOGGING)

import api from './api';

export const getAllTasks = async (params = {}) => {
  try {
    let url = '/tasks';
    if (params.groupId) url += `?groupId=${params.groupId}`;
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    // --- IMPROVED ERROR HANDLING ---
    if (error.code === 'ECONNABORTED') {
      console.error("API Error: Request timed out. The server is not responding.", error);
    } else {
      console.error("API Error: Could not fetch tasks.", error.response || error.message);
    }
    // --- END OF IMPROVEMENT ---
    throw error;
  }
};

// ... (the other functions like createTask, updateTask can remain the same)
export const createTask = async (taskData) => {
  try {
    const response = await api.post('/tasks', taskData);
    return response.data;
  } catch (error) {
    console.error("API Error: Could not create task.", error.response);
    throw error;
  }
};

/**
 * Updates an existing task by its ID.
 * PUT /api/tasks/:id
 */
export const updateTask = async (taskId, updateData) => {
  try {
    const response = await api.put(`/tasks/${taskId}`, updateData);
    return response.data;
  } catch (error) {
    console.error("API Error: Could not update task.", error.response);
    throw error;
  }
};

/**
 * Deletes a task by its ID.
 * DELETE /api/tasks/:id
 */
export const deleteTask = async (taskId) => {
  try {
    const response = await api.delete(`/tasks/${taskId}`);
    return response.data;
  } catch (error) { // <-- FIX IS HERE
    console.error("API Error: Could not delete task.", error.response);
    throw error;
  }
};