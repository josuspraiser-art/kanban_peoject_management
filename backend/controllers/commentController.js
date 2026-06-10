const crypto = require('crypto');
const dbHelper = require('../config/db');

// Get all comments for a task
exports.getComments = async (req, res) => {
  const { taskId } = req.params;

  try {
    // Check if task exists
    const task = await dbHelper.queryGet('SELECT id FROM tasks WHERE id = ?', [taskId]);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const comments = await dbHelper.queryAll(`
      SELECT 
        c.id, 
        c.taskId, 
        c.authorId, 
        c.content, 
        c.createdAt,
        u.name AS authorName
      FROM comments c
      LEFT JOIN users u ON c.authorId = u.id
      WHERE c.taskId = ?
      ORDER BY c.createdAt ASC
    `, [taskId]);

    return res.json(comments);
  } catch (error) {
    console.error('Error fetching comments:', error);
    return res.status(500).json({ error: 'Server error fetching comments' });
  }
};

// Add a comment to a task
exports.addComment = async (req, res) => {
  const { taskId } = req.params;
  const { content } = req.body;
  const authorId = req.user.id;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Comment content cannot be empty' });
  }

  try {
    // Check if task exists
    const task = await dbHelper.queryGet('SELECT id FROM tasks WHERE id = ?', [taskId]);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const commentId = crypto.randomUUID();

    // Start Transaction
    await dbHelper.queryRun('BEGIN TRANSACTION');

    // Insert comment
    await dbHelper.queryRun(
      `INSERT INTO comments (id, taskId, authorId, content) VALUES (?, ?, ?, ?)`,
      [commentId, taskId, authorId, content.trim()]
    );

    // Insert activity log
    const activityId = crypto.randomUUID();
    const metadata = JSON.stringify({ snippet: content.trim().substring(0, 60) });
    await dbHelper.queryRun(
      `INSERT INTO activity_logs (id, taskId, actorId, action, metadata) VALUES (?, ?, ?, ?, ?)`,
      [activityId, taskId, authorId, 'COMMENT', metadata]
    );

    // Commit Transaction
    await dbHelper.queryRun('COMMIT');

    // Retrieve full newly created comment with author name
    const newComment = await dbHelper.queryGet(`
      SELECT 
        c.id, 
        c.taskId, 
        c.authorId, 
        c.content, 
        c.createdAt,
        u.name AS authorName
      FROM comments c
      LEFT JOIN users u ON c.authorId = u.id
      WHERE c.id = ?
    `, [commentId]);

    return res.status(201).json(newComment);
  } catch (error) {
    try {
      await dbHelper.queryRun('ROLLBACK');
    } catch (rbError) {
      console.error('Rollback error:', rbError);
    }
    console.error('Error adding comment:', error);
    return res.status(500).json({ error: 'Server error adding comment' });
  }
};
