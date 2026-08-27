const express = require('express');
const router = express.Router();
const db = require('../database/db');

// GET /api/courses - List all SMVEC courses
router.get('/', (req, res) => {
  try {
    const courses = db.getCourses();
    res.json(courses);
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
});

module.exports = router;
