import React, { useState } from 'react';
import TaskCard from './TaskCard';

const KanbanColumn = ({ title, status, tasks, onTaskDrop, onTaskClick }) => {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      onTaskDrop(taskId, status);
    }
  };

  const getStatusClass = (statusVal) => {
    switch (statusVal) {
      case 'BACKLOG': return 'status-backlog';
      case 'IN_PROGRESS': return 'status-in-progress';
      case 'DONE': return 'status-done';
      default: return '';
    }
  };

  return (
    <div
      className={`kanban-column glass-panel ${isDragOver ? 'column-drag-hover' : ''}`}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="column-header">
        <div className="column-title-group">
          <span className={`status-dot ${getStatusClass(status)}`}></span>
          <h3 className="column-title">{title}</h3>
        </div>
        <span className="column-count">{tasks.length}</span>
      </div>

      <div className="column-cards-list">
        {tasks.length === 0 ? (
          <div className="column-empty-state">
            <span>No tasks here</span>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard key={task.id} task={task} onClick={() => onTaskClick(task)} />
          ))
        )}
      </div>
    </div>
  );
};

export default KanbanColumn;
