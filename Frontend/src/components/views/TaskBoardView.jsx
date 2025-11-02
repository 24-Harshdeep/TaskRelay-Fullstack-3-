// src/components/views/TaskBoardView.jsx
import React, { useState } from 'react';
import { useMode } from '../../context/ModeContext';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import TaskCard from '../tasks/TaskCard';
import { useTasks } from '../../hooks/useTasks';

const TaskBoardView = () => {
  const { tasks, updateTask } = useTasks();

  // Group tasks by status
  const columns = {
    'To Do': tasks.filter(task => task.status === 'To Do'),
    'In Progress': tasks.filter(task => task.status === 'In Progress'),
    'Done': tasks.filter(task => task.status === 'Done')
  };

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    // If dropped outside a droppable area
    if (!destination) return;

    // If dropped in the same position
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    // Find the task being dragged
    const task = tasks.find(t => (t._id || t.id) === draggableId);
    if (!task) return;

    // Update task status
    const newStatus = destination.droppableId;
    try {
      await updateTask(task._id || task.id, { ...task, status: newStatus });
    } catch (err) {
      console.error('Failed to update task:', err);
      alert('Failed to move task. Please try again.');
    }
  };

  const getColumnColor = (columnName) => {
    switch (columnName) {
      case 'To Do':
        return 'bg-gradient-to-br from-slate-50 to-gray-100';
      case 'In Progress':
        return 'bg-gradient-to-br from-amber-50 to-yellow-100';
      case 'Done':
        return 'bg-gradient-to-br from-emerald-50 to-green-100';
      default:
        return 'bg-gradient-to-br from-slate-50 to-gray-100';
    }
  };

  const getColumnDot = (columnName) => {
    switch (columnName) {
      case 'To Do':
        return 'bg-slate-500';
      case 'In Progress':
        return 'bg-amber-500';
      case 'Done':
        return 'bg-emerald-500';
      default:
        return 'bg-slate-500';
    }
  };

  const getColumnBadge = (columnName) => {
    switch (columnName) {
      case 'To Do':
        return 'bg-slate-200 text-slate-700';
      case 'In Progress':
        return 'bg-amber-200 text-amber-800';
      case 'Done':
        return 'bg-emerald-200 text-emerald-800';
      default:
        return 'bg-slate-200 text-slate-700';
    }
  };

  const { mode } = useMode();

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className={`grid grid-cols-1 md:grid-cols-3 ${mode === 'personal' ? 'gap-8' : 'gap-6'}`}>
        {Object.entries(columns).map(([columnName, columnTasks]) => (
          <div key={columnName} className="flex flex-col">
            {/* Column Header with modern styling */}
            <div className="flex items-center gap-3 mb-4 px-2">
              <span className={`w-3 h-3 rounded-full ${getColumnDot(columnName)} shadow-sm`}></span>
              <h3 className="text-lg font-bold text-gray-800 tracking-tight">
                {columnName}
              </h3>
              <span className={`text-xs font-semibold px-3 py-1 rounded-full ${getColumnBadge(columnName)} shadow-sm`}>
                {columnTasks.length}
              </span>
            </div>

            {/* Droppable Column with enhanced visuals */}
            <Droppable droppableId={columnName}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`flex-1 rounded-xl ${mode === 'personal' ? 'p-5' : 'p-4'} space-y-4 min-h-[300px] transition-all duration-200 border-2 ${
                    snapshot.isDraggingOver 
                      ? 'border-indigo-400 bg-indigo-50/50 shadow-lg scale-[1.02]' 
                      : `border-transparent ${getColumnColor(columnName)} shadow-sm`
                  }`}
                >
                  {columnTasks.length === 0 && (
                    <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
                      Drop tasks here
                    </div>
                  )}
                  {columnTasks.map((task, index) => (
                    <Draggable
                      key={task._id || task.id}
                      draggableId={task._id || task.id}
                      index={index}
                    >
                        {(provided, snapshot) => (
                          <TaskCard
                            ref={provided.innerRef}
                            draggableProps={provided.draggableProps}
                            dragHandleProps={provided.dragHandleProps}
                            className={snapshot.isDragging ? 'shadow-2xl ring-4 ring-indigo-400 ring-opacity-50 rotate-2 scale-105' : ''}
                            task={task}
                          />
                        )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
};

export default TaskBoardView;