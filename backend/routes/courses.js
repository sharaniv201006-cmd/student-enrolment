const express = require('express');
const router = express.Router();
const db = require('../database/db');

// GET /api/courses
router.get('/', async (req, res) => {
  try {
    const courses = await db.getCourses();

    console.log('Courses from Supabase:', courses);

    res.json(courses);
  } catch (error) {
    console.error('Error fetching courses:', error);

    res.status(500).json({
      error: 'Failed to fetch courses',
      details: error.message || error
    });
  }
});

module.exports = router;