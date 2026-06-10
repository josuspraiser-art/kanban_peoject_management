const crypto = require('crypto');
const dbHelper = require('../config/db');

// Get all tasks for the board
exports.getTasks = async (req, res) => {
  try {
    const tasks = await dbHelper.queryAll(`
      SELECT 
        t.id, 
        t.title, 
        t.description, 
        t.status, 
        t.assigneeId, 
        t.createdBy, 
        t.createdAt, 
        t.updatedAt,
        u1.name AS creatorName,
        u2.name AS assigneeName
      FROM tasks t
      LEFT JOIN users u1 ON t.createdBy = u1.id
      LEFT JOIN users u2 ON t.assigneeId = u2.id
      ORDER BY t.createdAt DESC
    `);
    
    return res.json(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return res.status(500).json({ error: 'Server error fetching tasks' });
  }
};

// Create a task
exports.createTask = async (req, res) => {
  const { title, description } = req.body;
  
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Task title is required' });
  }

  const taskId = crypto.randomUUID();
  const createdBy = req.user.id;
  const status = 'BACKLOG';

  try {
    // Start Transaction
    await dbHelper.queryRun('BEGIN TRANSACTION');

    // Insert task
    await dbHelper.queryRun(
      `INSERT INTO tasks (id, title, description, status, createdBy) VALUES (?, ?, ?, ?, ?)`,
      [taskId, title.trim(), description ? description.trim() : '', status, createdBy]
    );

    // Insert activity log
    const activityId = crypto.randomUUID();
    const metadata = JSON.stringify({ title: title.trim() });
    await dbHelper.queryRun(
      `INSERT INTO activity_logs (id, taskId, actorId, action, metadata) VALUES (?, ?, ?, ?, ?)`,
      [activityId, taskId, createdBy, 'CREATE', metadata]
    );

    // Commit Transaction
    await dbHelper.queryRun('COMMIT');

    // Fetch and return the newly created task with creator name
    const newTask = await dbHelper.queryGet(`
      SELECT 
        t.id, 
        t.title, 
        t.description, 
        t.status, 
        t.assigneeId, 
        t.createdBy, 
        t.createdAt, 
        t.updatedAt,
        u.name AS creatorName
      FROM tasks t
      LEFT JOIN users u ON t.createdBy = u.id
      WHERE t.id = ?
    `, [taskId]);

    return res.status(201).json(newTask);
  } catch (error) {
    // Rollback Transaction on error
    try {
      await dbHelper.queryRun('ROLLBACK');
    } catch (rbError) {
      console.error('Rollback error:', rbError);
    }
    console.error('Error creating task:', error);
    return res.status(500).json({ error: 'Server error creating task' });
  }
};

// Update task status and other attributes
exports.updateTask = async (req, res) => {
  const { taskId } = req.params;
  const { title, description, assigneeId, status } = req.body;

  try {
    // 1. Fetch current task state
    const currentTask = await dbHelper.queryGet('SELECT * FROM tasks WHERE id = ?', [taskId]);
    if (!currentTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const updatedTitle = title !== undefined ? title.trim() : currentTask.title;
    const updatedDescription = description !== undefined ? description.trim() : currentTask.description;
    const updatedAssigneeId = assigneeId !== undefined ? assigneeId : currentTask.assigneeId;
    const updatedStatus = status !== undefined ? status : currentTask.status;

    // Validate title is not empty if provided
    if (title !== undefined && !updatedTitle) {
      return res.status(400).json({ error: 'Task title cannot be empty' });
    }

    // Validate status values
    if (status !== undefined && !['BACKLOG', 'IN_PROGRESS', 'DONE'].includes(status)) {
      return res.status(400).json({ error: 'Invalid task status' });
    }

    // Validate assigneeId user exists if provided and not null
    if (assigneeId !== undefined && assigneeId !== null) {
      const userExists = await dbHelper.queryGet('SELECT id FROM users WHERE id = ?', [assigneeId]);
      if (!userExists) {
        return res.status(400).json({ error: 'Assignee user does not exist' });
      }
    }

    // Start Transaction
    await dbHelper.queryRun('BEGIN TRANSACTION');

    const updatedAt = new Date().toISOString();
    await dbHelper.queryRun(
      `UPDATE tasks SET title = ?, description = ?, status = ?, assigneeId = ?, updatedAt = ? WHERE id = ?`,
      [updatedTitle, updatedDescription, updatedStatus, updatedAssigneeId, updatedAt, taskId]
    );

    // Track Activities
    const actorId = req.user.id;

    // A. Status Change
    if (status !== undefined && status !== currentTask.status) {
      const activityId = crypto.randomUUID();
      const metadata = JSON.stringify({ from: currentTask.status, to: status });
      await dbHelper.queryRun(
        `INSERT INTO activity_logs (id, taskId, actorId, action, metadata) VALUES (?, ?, ?, ?, ?)`,
        [activityId, taskId, actorId, 'STATUS_CHANGE', metadata]
      );
    }

    // B. Assignee Change
    if (assigneeId !== undefined && assigneeId !== currentTask.assigneeId) {
      const activityId = crypto.randomUUID();
      const metadata = JSON.stringify({ from: currentTask.assigneeId, to: assigneeId });
      await dbHelper.queryRun(
        `INSERT INTO activity_logs (id, taskId, actorId, action, metadata) VALUES (?, ?, ?, ?, ?)`,
        [activityId, taskId, actorId, 'ASSIGN', metadata]
      );
    }

    // C. General Update
    if ((title !== undefined && title !== currentTask.title) || 
        (description !== undefined && description !== currentTask.description)) {
      const activityId = crypto.randomUUID();
      const metadata = JSON.stringify({ 
        titleChanged: title !== undefined && title !== currentTask.title,
        descChanged: description !== undefined && description !== currentTask.description
      });
      await dbHelper.queryRun(
        `INSERT INTO activity_logs (id, taskId, actorId, action, metadata) VALUES (?, ?, ?, ?, ?)`,
        [activityId, taskId, actorId, 'UPDATE', metadata]
      );
    }

    await dbHelper.queryRun('COMMIT');

    // Return fully updated task
    const updatedTask = await dbHelper.queryGet(`
      SELECT 
        t.id, 
        t.title, 
        t.description, 
        t.status, 
        t.assigneeId, 
        t.createdBy, 
        t.createdAt, 
        t.updatedAt,
        u1.name AS creatorName,
        u2.name AS assigneeName
      FROM tasks t
      LEFT JOIN users u1 ON t.createdBy = u1.id
      LEFT JOIN users u2 ON t.assigneeId = u2.id
      WHERE t.id = ?
    `, [taskId]);

    return res.json(updatedTask);
  } catch (error) {
    try {
      await dbHelper.queryRun('ROLLBACK');
    } catch (rbError) {
      console.error('Rollback error:', rbError);
    }
    console.error('Error updating task:', error);
    return res.status(500).json({ error: 'Server error updating task' });
  }
};

// Delete a task
exports.deleteTask = async (req, res) => {
  const { taskId } = req.params;

  try {
    const task = await dbHelper.queryGet('SELECT * FROM tasks WHERE id = ?', [taskId]);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    await dbHelper.queryRun('BEGIN TRANSACTION');
    await dbHelper.queryRun('DELETE FROM tasks WHERE id = ?', [taskId]);
    await dbHelper.queryRun('COMMIT');

    return res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    try {
      await dbHelper.queryRun('ROLLBACK');
    } catch (rbError) {
      console.error('Rollback error:', rbError);
    }
    console.error('Error deleting task:', error);
    return res.status(500).json({ error: 'Server error deleting task' });
  }
};

// Get task activity history
exports.getTaskActivity = async (req, res) => {
  const { taskId } = req.params;

  try {
    const task = await dbHelper.queryGet('SELECT id FROM tasks WHERE id = ?', [taskId]);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const logs = await dbHelper.queryAll(`
      SELECT 
        a.id, 
        a.taskId, 
        a.actorId, 
        a.action, 
        a.metadata, 
        a.createdAt,
        u.name AS actorName
      FROM activity_logs a
      LEFT JOIN users u ON a.actorId = u.id
      WHERE a.taskId = ?
      ORDER BY a.createdAt ASC
    `, [taskId]);

    return res.json(logs);
  } catch (error) {
    console.error('Error fetching task activity:', error);
    return res.status(500).json({ error: 'Server error fetching task activity logs' });
  }
};


