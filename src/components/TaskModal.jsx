import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, User, Trash2, Save, FilePlus } from 'lucide-react';
import TaskComments from './TaskComments';
import TaskActivity from './TaskActivity';


const TaskModal = ({ task, onClose, onSave, onDelete }) => {
  const { token } = useAuth();
  const isEditMode = !!task;

  const [title, setTitle] = useState(task ? task.title : '');
  const [description, setDescription] = useState(task ? task.description || '' : '');
  const [status, setStatus] = useState(task ? task.status : 'BACKLOG');
  const [assigneeId, setAssigneeId] = useState(task ? task.assigneeId || '' : '');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [activeTab, setActiveTab] = useState('comments'); // 'comments' or 'activity'
  
  const [users, setUsers] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Fetch all registered users for the assignee selection list
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch('/api/users', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setUsers(data);
        }
      } catch (err) {
        console.error('Failed to load user list:', err);
      }
    };

    fetchUsers();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = isEditMode 
        ? { title: title.trim(), description: description.trim(), status, assigneeId: assigneeId || null }
        : { title: title.trim(), description: description.trim() };
      
      await onSave(payload);
    } catch (err) {
      setError(err.message || 'Operation failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = async () => {
    setIsSubmitting(true);
    try {
      await onDelete(task.id);
    } catch (err) {
      setError(err.message || 'Failed to delete task.');
      setIsSubmitting(false);
      setShowDeleteConfirm(false);
    }
  };


  if (showDeleteConfirm) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
          
          <div className="modal-header">
            <h2 className="modal-title">Delete Task</h2>
          </div>
          
          <div style={{ marginBottom: '24px', fontSize: '14px', color: 'var(--text-secondary)' }}>
            Are you sure you want to delete <strong>{title}</strong>? This action cannot be undone and will permanently remove all related comments and logs.
          </div>
          
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: 'auto' }}
              onClick={() => setShowDeleteConfirm(false)}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            
            <button
              type="button"
              className="btn btn-danger"
              style={{ width: 'auto' }}
              onClick={handleConfirmDelete}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
              ) : (
                <>
                  <Trash2 size={16} />
                  <span>Yes, Delete Task</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="modal-header">
          <h2 className="modal-title">
            {isEditMode ? 'Task Details' : 'Create New Task'}
          </h2>
        </div>

        {error && <div className="auth-error" style={{ marginBottom: '20px' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="modal-title-input">Task Title</label>
            <input
              id="modal-title-input"
              type="text"
              className="form-input"
              style={{ paddingLeft: '16px' }}
              placeholder="e.g. Implement user login API"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="modal-desc-input">Description</label>
            <textarea
              id="modal-desc-input"
              className="form-input"
              style={{ paddingLeft: '16px', minHeight: '120px', resize: 'vertical' }}
              placeholder="Add more details about this task..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          {isEditMode && (
            <div className="form-row">
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label" htmlFor="modal-status-select">Status</label>
                <select
                  id="modal-status-select"
                  className="form-input"
                  style={{ paddingLeft: '16px' }}
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  disabled={isSubmitting}
                >
                  <option value="BACKLOG">Backlog</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="DONE">Done</option>
                </select>
              </div>

              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label" htmlFor="modal-assignee-select">Assignee</label>
                <div className="input-wrapper">
                  <select
                    id="modal-assignee-select"
                    className="form-input"
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                    disabled={isSubmitting}
                  >
                    <option value="">Unassigned</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                  <User className="input-icon" size={16} />
                </div>
              </div>
            </div>
          )}

          {isEditMode && (
            <div className="modal-tabs">
              <button
                type="button"
                className={`tab-btn ${activeTab === 'comments' ? 'active' : ''}`}
                onClick={() => setActiveTab('comments')}
              >
                Discussion
              </button>
              <button
                type="button"
                className={`tab-btn ${activeTab === 'activity' ? 'active' : ''}`}
                onClick={() => setActiveTab('activity')}
              >
                Activity Log
              </button>
            </div>
          )}

          {isEditMode && activeTab === 'comments' && <TaskComments taskId={task.id} />}
          {isEditMode && activeTab === 'activity' && <TaskActivity taskId={task.id} />}


          <div className="modal-actions">

            {isEditMode && (
              <button
                type="button"
                className="btn btn-danger"
                style={{ marginRight: 'auto', width: 'auto' }}
                onClick={handleDeleteClick}
                disabled={isSubmitting}
              >
                <Trash2 size={16} />
                <span>Delete</span>
              </button>
            )}

            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: 'auto' }}
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: 'auto' }}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
              ) : isEditMode ? (
                <>
                  <Save size={16} />
                  <span>Save Changes</span>
                </>
              ) : (
                <>
                  <FilePlus size={16} />
                  <span>Create Task</span>
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};


export default TaskModal;
