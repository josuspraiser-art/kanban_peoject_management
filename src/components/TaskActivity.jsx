import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  FilePlus, 
  ArrowRightLeft, 
  UserPlus, 
  Edit3, 
  MessageSquare, 
  AlertCircle, 
  RefreshCw,
  Clock
} from 'lucide-react';

const TaskActivity = ({ taskId }) => {
  const { token } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchActivity = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`/api/tasks/${taskId}/activity`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setLogs(data);
        } else {
          const errData = await response.json();
          setError(errData.error || 'Failed to load activity log.');
        }
      } catch (err) {
        console.error(err);
        setError('Network error loading activity logs.');
      } finally {
        setLoading(false);
      }
    };

    fetchActivity();
  }, [taskId, token]);

  const getActivityIcon = (action) => {
    switch (action) {
      case 'CREATE':
        return <FilePlus size={14} className="timeline-icon-svg create" />;
      case 'STATUS_CHANGE':
        return <ArrowRightLeft size={14} className="timeline-icon-svg status" />;
      case 'ASSIGN':
        return <UserPlus size={14} className="timeline-icon-svg assign" />;
      case 'UPDATE':
        return <Edit3 size={14} className="timeline-icon-svg update" />;
      case 'COMMENT':
        return <MessageSquare size={14} className="timeline-icon-svg comment" />;
      default:
        return <Clock size={14} className="timeline-icon-svg default" />;
    }
  };

  const formatActivityMessage = (log) => {
    let metadata = {};
    try {
      if (log.metadata) {
        metadata = JSON.parse(log.metadata);
      }
    } catch (e) {
      console.error('Failed to parse log metadata:', e);
    }

    const actorName = log.actorName || 'Someone';

    switch (log.action) {
      case 'CREATE':
        return (
          <>
            <strong>{actorName}</strong> created this task
          </>
        );
      case 'STATUS_CHANGE':
        const fromStatus = metadata.from || 'BACKLOG';
        const toStatus = metadata.to || 'BACKLOG';
        return (
          <>
            <strong>{actorName}</strong> moved task from <span className="badge-status-old">{fromStatus}</span> to <span className="badge-status-new">{toStatus}</span>
          </>
        );
      case 'ASSIGN':
        if (!metadata.to) {
          return (
            <>
              <strong>{actorName}</strong> unassigned this task
            </>
          );
        }
        return (
          <>
            <strong>{actorName}</strong> updated the assignee
          </>
        );
      case 'UPDATE':
        let changeText = 'updated task details';
        if (metadata.titleChanged && metadata.descChanged) {
          changeText = 'updated title and description';
        } else if (metadata.titleChanged) {
          changeText = 'updated title';
        } else if (metadata.descChanged) {
          changeText = 'updated description';
        }
        return (
          <>
            <strong>{actorName}</strong> {changeText}
          </>
        );
      case 'COMMENT':
        const snippet = metadata.snippet ? `"${metadata.snippet}"` : 'a comment';
        return (
          <>
            <strong>{actorName}</strong> commented: <span className="comment-snippet">{snippet}</span>
          </>
        );
      default:
        return (
          <>
            <strong>{actorName}</strong> performed action <code>{log.action}</code>
          </>
        );
    }
  };

  if (loading) {
    return (
      <div className="comments-loading">
        <RefreshCw className="spinner" size={20} />
        <span>Loading activity history...</span>
      </div>
    );
  }

  return (
    <div className="activity-section">
      <h3 className="comments-section-title">Activity Timeline</h3>

      {error && (
        <div className="auth-error" style={{ marginBottom: '16px', fontSize: '13px' }}>
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}

      {logs.length === 0 ? (
        <div className="comments-empty">
          <span>No activity logged for this task.</span>
        </div>
      ) : (
        <div className="timeline-container">
          {logs.map((log) => (
            <div key={log.id} className="timeline-item">
              <div className="timeline-badge-wrapper">
                <div className="timeline-badge">
                  {getActivityIcon(log.action)}
                </div>
              </div>
              <div className="timeline-content-wrapper">
                <div className="timeline-message">
                  {formatActivityMessage(log)}
                </div>
                <div className="timeline-timestamp">
                  {new Date(log.createdAt).toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TaskActivity;
