import React from 'react';
import { useState } from 'react';
import { useTasks } from '../../context/TaskContext';
import TaskForm from './TaskForm';

const AddTaskModal = ({ isOpen, onClose }) => {
  const { addTask } = useTasks();
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (data) => {
    try {
      setSubmitting(true);
      await addTask({
        title: data.title,
        description: data.description,
        dueDate: data.dueDate || null,
        status: 'To Do',
        difficulty: data.difficulty,
        timeTaken: data.timeTaken,
        timerDuration: data.timerDuration,
      });
      onClose();
    } catch (err) {
      // Keep modal open and surface error in console for now
      console.error('AddTaskModal: failed to create task', err);
      alert('Could not create task. Check console for details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* overlay sits behind the modal (lower z) */}
      <div className="absolute inset-0 bg-black/40 z-40" onClick={onClose} />
      {/* modal content has higher z so it receives pointer events */}
      <div className="relative w-full max-w-lg mx-4 bg-white rounded-xl shadow-lg p-6 z-50 pointer-events-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Create Task</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
        </div>
        <TaskForm
          onCancel={onClose}
          onSubmit={handleSubmit}
          initialData={{}}
        />
        {submitting && <div className="mt-3 text-sm text-gray-500">Creating...</div>}
      </div>
    </div>
  );
};

export default AddTaskModal;
