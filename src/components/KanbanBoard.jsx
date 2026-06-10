import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import KanbanColumn from './KanbanColumn';
import TaskModal from './TaskModal';
import { AlertCircle, RefreshCw, Plus } from 'lucide-react';

const KanbanBoard = () => {
  const { token } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal states
  const [selectedTask, setSelectedTask] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/tasks', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      } else {
        const errData = await response.json();
        setError(errData.error || 'Failed to load tasks.');
      }
    } catch (err) {
      console.error(err);
      setError('Network error loading tasks. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [token]);

  const handleTaskDrop = async (taskId, targetStatus) => {
    const taskIndex = tasks.findIndex((t) => t.id === taskId);
    if (taskIndex === -1) return;

    const task = tasks[taskIndex];
    if (task.status === targetStatus) return;

    const originalStatus = task.status;

    // 1. Optimistic Update in State
    const updatedTasks = [...tasks];
    updatedTasks[taskIndex] = { ...task, status: targetStatus };
    setTasks(updatedTasks);

    // 2. Persist to API
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: targetStatus })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to update task status.');
      }

      const savedTask = await response.json();
      setTasks((prevTasks) =>
        prevTasks.map((t) => (t.id === taskId ? savedTask : t))
      );
    } catch (err) {
      console.error('Task status update failed, rolling back:', err);
      // 3. Rollback on failure
      setTasks((prevTasks) =>
        prevTasks.map((t) => (t.id === taskId ? { ...t, status: originalStatus } : t))
      );
      setError(`Failed to move task: ${err.message}. Reverted.`);
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleCreateTask = async (taskData) => {
    const response = await fetch('/api/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(taskData)
    });
    
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to create task.');
    }
    
    setTasks((prev) => [data, ...prev]);
    setIsCreateOpen(false);
  };

  const handleUpdateTask = async (taskId, updatedData) => {
    const response = await fetch(`/api/tasks/${taskId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(updatedData)
    });
    
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to update task.');
    }
    
    setTasks((prev) => prev.map((t) => (t.id === taskId ? data : t)));
    setSelectedTask(null);
  };

  const handleDeleteTask = async (taskId) => {
    const response = await fetch(`/api/tasks/${taskId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'Failed to delete task.');
    }
    
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    setSelectedTask(null);
  };

  if (loading) {
    return (
      <div className="board-loading">
        <RefreshCw className="spinner" size={36} />
        <p>Loading tasks...</p>
      </div>
    );
  }

  return (
    <div className="board-container">
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
        <button className="btn btn-primary" onClick={() => setIsCreateOpen(true)} style={{ width: 'auto' }}>
          <Plus size={16} />
          <span>New Task</span>
        </button>
      </div>

      {error && (
        <div className="auth-error" style={{ maxWidth: '600px', margin: '0 auto 24px auto' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="kanban-grid">
        <KanbanColumn
          title="Backlog"
          status="BACKLOG"
          tasks={tasks.filter((t) => t.status === 'BACKLOG')}
          onTaskDrop={handleTaskDrop}
          onTaskClick={(task) => setSelectedTask(task)}
        />
        <KanbanColumn
          title="In Progress"
          status="IN_PROGRESS"
          tasks={tasks.filter((t) => t.status === 'IN_PROGRESS')}
          onTaskDrop={handleTaskDrop}
          onTaskClick={(task) => setSelectedTask(task)}
        />
        <KanbanColumn
          title="Done"
          status="DONE"
          tasks={tasks.filter((t) => t.status === 'DONE')}
          onTaskDrop={handleTaskDrop}
          onTaskClick={(task) => setSelectedTask(task)}
        />
      </div>

      {/* Render Create Modal */}
      {isCreateOpen && (
        <TaskModal
          onClose={() => setIsCreateOpen(false)}
          onSave={handleCreateTask}
        />
      )}

      {/* Render Edit Modal */}
      {selectedTask && (
        <TaskModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onSave={(data) => handleUpdateTask(selectedTask.id, data)}
          onDelete={handleDeleteTask}
        />
      )}
    </div>
  );
};

export default KanbanBoard;
