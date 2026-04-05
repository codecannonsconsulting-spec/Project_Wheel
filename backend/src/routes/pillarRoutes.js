const express = require('express');
const { pool } = require('../db/pool');

const router = express.Router();

// GET /goals
router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, title, color, user_id, created_at
       FROM goals
       ORDER BY created_at DESC`
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Failed to fetch goals' });
  }
});

module.exports = router;
