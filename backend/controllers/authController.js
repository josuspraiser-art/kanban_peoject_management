const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const dbHelper = require('../config/db');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkeyformvpkanbanboard2026';

exports.signup = async (req, res) => {
  const { name, email, password } = req.body;

  // 1. Validate inputs
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Name is required' });
  }
  if (!email || !email.trim()) {
    return res.status(400).json({ error: 'Email is required' });
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long' });
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    // 2. Check if email already exists
    const existingUser = await dbHelper.queryGet('SELECT * FROM users WHERE email = ?', [normalizedEmail]);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // 3. Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // 4. Create user & seed initial tasks inside transaction
    const userId = crypto.randomUUID();
    
    await dbHelper.queryRun('BEGIN TRANSACTION');
    
    // Insert user
    await dbHelper.queryRun(
      'INSERT INTO users (id, name, email, passwordHash) VALUES (?, ?, ?, ?)',
      [userId, name.trim(), normalizedEmail, passwordHash]
    );

    // Seed Task 1
    const task1Id = crypto.randomUUID();
    await dbHelper.queryRun(
      'INSERT INTO tasks (id, title, description, status, createdBy) VALUES (?, ?, ?, ?, ?)',
      [task1Id, 'Welcome to TaskFlow! 👋', 'This is your first task card. Try dragging it from Backlog to In Progress!', 'BACKLOG', userId]
    );
    await dbHelper.queryRun(
      'INSERT INTO activity_logs (id, taskId, actorId, action, metadata) VALUES (?, ?, ?, ?, ?)',
      [crypto.randomUUID(), task1Id, userId, 'CREATE', JSON.stringify({ title: 'Welcome to TaskFlow! 👋' })]
    );

    // Seed Task 2
    const task2Id = crypto.randomUUID();
    await dbHelper.queryRun(
      'INSERT INTO tasks (id, title, description, status, createdBy, assigneeId) VALUES (?, ?, ?, ?, ?, ?)',
      [task2Id, 'Collaborate with Comments', 'Click on any task to open details, where you can view progress history and discuss details with your team.', 'BACKLOG', userId, userId]
    );
    await dbHelper.queryRun(
      'INSERT INTO activity_logs (id, taskId, actorId, action, metadata) VALUES (?, ?, ?, ?, ?)',
      [crypto.randomUUID(), task2Id, userId, 'CREATE', JSON.stringify({ title: 'Collaborate with Comments' })]
    );
    await dbHelper.queryRun(
      'INSERT INTO activity_logs (id, taskId, actorId, action, metadata) VALUES (?, ?, ?, ?, ?)',
      [crypto.randomUUID(), task2Id, userId, 'ASSIGN', JSON.stringify({ from: null, to: userId })]
    );

    // Seed Task 3
    const task3Id = crypto.randomUUID();
    await dbHelper.queryRun(
      'INSERT INTO tasks (id, title, description, status, createdBy) VALUES (?, ?, ?, ?, ?)',
      [task3Id, 'Explore Project Boundaries', 'Review the system boundaries document to see what\'s excluded from this lightweight MVP.', 'IN_PROGRESS', userId]
    );
    await dbHelper.queryRun(
      'INSERT INTO activity_logs (id, taskId, actorId, action, metadata) VALUES (?, ?, ?, ?, ?)',
      [crypto.randomUUID(), task3Id, userId, 'CREATE', JSON.stringify({ title: 'Explore Project Boundaries' })]
    );
    await dbHelper.queryRun(
      'INSERT INTO activity_logs (id, taskId, actorId, action, metadata) VALUES (?, ?, ?, ?, ?)',
      [crypto.randomUUID(), task3Id, userId, 'STATUS_CHANGE', JSON.stringify({ from: 'BACKLOG', to: 'IN_PROGRESS' })]
    );

    await dbHelper.queryRun('COMMIT');


    // 5. Generate token
    const token = jwt.sign({ id: userId, name: name.trim(), email: normalizedEmail }, JWT_SECRET, {
      expiresIn: '7d'
    });

    return res.status(201).json({
      token,
      user: {
        id: userId,
        name: name.trim(),
        email: normalizedEmail
      }
    });
  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({ error: 'Server error during signup' });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  // 1. Validate inputs
  if (!email || !email.trim()) {
    return res.status(400).json({ error: 'Email is required' });
  }
  if (!password) {
    return res.status(400).json({ error: 'Password is required' });
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    // 2. Retrieve user
    const user = await dbHelper.queryGet('SELECT * FROM users WHERE email = ?', [normalizedEmail]);
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // 3. Compare password
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // 4. Generate token
    const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, {
      expiresIn: '7d'
    });

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Server error during login' });
  }
};

exports.getCurrentUser = async (req, res) => {
  try {
    const user = await dbHelper.queryGet('SELECT id, name, email, createdAt FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    return res.status(500).json({ error: 'Server error retrieving current user' });
  }
};
