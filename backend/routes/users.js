const express = require('express');
const router = express.Router();
const dbHelper = require('../config/db');
const authMiddleware = require('../middleware/auth');

// Protect all user directory routes
router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const users = await dbHelper.queryAll('SELECT id, name FROM users ORDER BY name ASC');
    return res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    return res.status(500).json({ error: 'Server error fetching user directory' });
  }
});

module.exports = router;
