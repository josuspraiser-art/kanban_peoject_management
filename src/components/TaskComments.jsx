import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Send, AlertCircle, RefreshCw } from 'lucide-react';

const TaskComments = ({ taskId }) => {
  const { token } = useAuth();
  const [comments, setComments] = useState([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  
  const commentsEndRef = useRef(null);

  const fetchComments = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/tasks/${taskId}/comments`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setComments(data);
      } else {
        const errData = await response.json();
        setError(errData.error || 'Failed to load comments.');
      }
    } catch (err) {
      console.error(err);
      setError('Network error loading comments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [taskId, token]);

  // Scroll to the bottom of the comments list when a new comment is loaded
  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments]);

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!newCommentText.trim()) return;

    setSubmitting(true);
    setError('');
    try {
      const response = await fetch(`/api/tasks/${taskId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: newCommentText })
      });

      const data = await response.json();
      if (response.ok) {
        setComments((prev) => [...prev, data]);
        setNewCommentText('');
      } else {
        setError(data.error || 'Failed to post comment.');
      }
    } catch (err) {
      console.error(err);
      setError('Network error posting comment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.charAt(0).toUpperCase();
  };

  return (
    <div className="comments-section">
      <h3 className="comments-section-title">Discussion</h3>

      {error && (
        <div className="auth-error" style={{ marginBottom: '16px', fontSize: '13px' }}>
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}

      <div className="comments-list">
        {loading ? (
          <div className="comments-loading">
            <RefreshCw className="spinner" size={20} />
            <span>Loading discussion...</span>
          </div>
        ) : comments.length === 0 ? (
          <div className="comments-empty">
            <span>No comments yet. Start the conversation!</span>
          </div>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="comment-item">
              <div className="comment-avatar">{getInitials(comment.authorName)}</div>
              <div className="comment-body-wrapper">
                <div className="comment-header">
                  <span className="comment-author">{comment.authorName}</span>
                  <span className="comment-time">
                    {new Date(comment.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="comment-content">
                  <p>{comment.content}</p>
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={commentsEndRef} />
      </div>

      <div className="comment-form">
        <textarea
          className="form-input comment-input"
          placeholder="Write a comment..."
          value={newCommentText}
          onChange={(e) => setNewCommentText(e.target.value)}
          disabled={submitting}
          rows={2}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />
        <button
          type="button"
          onClick={handleSubmit}
          className="btn btn-primary btn-send-comment"
          disabled={submitting || !newCommentText.trim()}
        >
          {submitting ? (
            <div className="spinner" style={{ width: '14px', height: '14px', borderWidth: '2px' }} />
          ) : (
            <>
              <Send size={14} />
              <span>Comment</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default TaskComments;
