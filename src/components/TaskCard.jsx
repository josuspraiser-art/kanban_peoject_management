import React from 'react';
import { AlignLeft, User } from 'lucide-react';

const TaskCard = ({ task, onClick }) => {
  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', task.id);
    e.dataTransfer.effectAllowed = 'move';
    // Add visual class for dragging state
    e.currentTarget.classList.add('dragging');
  };

  const handleDragEnd = (e) => {
    e.currentTarget.classList.remove('dragging');
  };

  return (
    <div
      className="task-card glass-panel"
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={onClick}
    >

      <div className="task-card-header">
        <h4 className="task-card-title">{task.title}</h4>
      </div>
      
      {task.description && (
        <div className="task-card-body">
          <p className="task-card-desc">
            {task.description.length > 80
              ? `${task.description.substring(0, 80)}...`
              : task.description}
          </p>
        </div>
      )}

      <div className="task-card-footer">
        <div className="task-meta">
          {task.description && <AlignLeft size={14} className="meta-icon" title="This task has a description." />}
        </div>

        <div className="task-assignee">
          <div className="assignee-badge" title={task.assigneeName ? `Assigned to ${task.assigneeName}` : 'Unassigned'}>
            <User size={12} />
            <span>{task.assigneeName ? task.assigneeName.split(' ')[0] : 'Unassigned'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
