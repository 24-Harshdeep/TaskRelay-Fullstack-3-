import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { TASKS, STATUS_ORDER } from '../data';
import TaskCard from '../ui/TaskCard';

function groupTasks(tasks) {
  const map = {};
  STATUS_ORDER.forEach(s => (map[s] = []));
  tasks.forEach(t => {
    if (!map[t.status]) map[t.status] = [];
    map[t.status].push(t);
  });
  return map;
}

export default function BoardView() {
  const [columns, setColumns] = useState(groupTasks(TASKS));

  function onDragEnd(result) {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const sourceCol = Array.from(columns[source.droppableId]);
    const [moved] = sourceCol.splice(source.index, 1);
    const destCol = Array.from(columns[destination.droppableId]);
    moved.status = destination.droppableId; // update status
    destCol.splice(destination.index, 0, moved);

    setColumns(prev => ({ ...prev, [source.droppableId]: sourceCol, [destination.droppableId]: destCol }));
  }

  return (
    <div className="space-x-4 flex overflow-x-auto pb-6">
      <DragDropContext onDragEnd={onDragEnd}>
        {STATUS_ORDER.map(status => (
          <Droppable droppableId={status} key={status}>
            {(provided) => (
              <div ref={provided.innerRef} {...provided.droppableProps} className="min-w-[320px] bg-white rounded-2xl p-4 shadow">
                <h4 className="font-semibold mb-3">{status}</h4>
                <div className="space-y-3">
                  {(columns[status] || []).map((task, idx) => (
                    <Draggable draggableId={task.id} index={idx} key={task.id}>
                      {(dr) => (
                        <div ref={dr.innerRef} {...dr.draggableProps} {...dr.dragHandleProps}>
                          <TaskCard task={task} />
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              </div>
            )}
          </Droppable>
        ))}
      </DragDropContext>
    </div>
  );
}
