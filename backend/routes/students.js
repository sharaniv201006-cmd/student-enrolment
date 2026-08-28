const express = require('express');

const router = express.Router();

const db = require('../database/db');

const { evaluateEligibility } = require('../services/eligibilityService');

// GET /api/students
router.get('/', async (req, res) => {
  try {
    const students = await db.getStudents();
    res.json(students);
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ error: 'Failed to fetch student data' });
  }
});

// POST /api/students/evaluate-preview
router.post('/evaluate-preview', async (req, res) => {
  try {
    const { maths, physics, chemistry, course_code } = req.body;

    const result = evaluateEligibility(
      maths,
      physics,
      chemistry,
      course_code
    );

    res.json(result);
  } catch (error) {
    console.error('Preview evaluation error:', error);
    res.status(500).json({ error: 'Preview evaluation failed' });
  }
});

// POST /api/students
router.post('/', async (req, res) => {
  try {
    const {
      reg_no,
      name,
      email,
      phone,
      board,
      maths,
      physics,
      chemistry,
      course_code
    } = req.body;

    if (
      !reg_no ||
      !name ||
      !email ||
      !phone ||
      maths === undefined ||
      physics === undefined ||
      chemistry === undefined ||
      !course_code
    ) {
      return res.status(400).json({
        error:
          'All fields (reg_no, name, email, phone, marks, course) are required'
      });
    }

    // Check duplicate register number
    const existing = await db.getStudentByRegNo(reg_no);

    if (existing) {
      return res.status(409).json({
        error: `Student with Register Number '${reg_no}' already exists.`
      });
    }

    // Calculate eligibility
    const evalResult = evaluateEligibility(
      maths,
      physics,
      chemistry,
      course_code
    );

    // Save student to Supabase
    const newStudent = await db.insertStudent({
      reg_no: reg_no.trim(),
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      board: board || 'State Board',
      maths: Number(maths),
      physics: Number(physics),
      chemistry: Number(chemistry),
      aggregate_pct: evalResult.aggregatePct,
      cutoff_score: evalResult.cutoffScore,
      course_code,
      status: evalResult.status,
      reason: evalResult.reason
    });

    // Real-time event
    if (req.io) {
      req.io.emit('ENROLMENT_CREATED', newStudent);
      req.io.emit('DATA_CHANGED', {
        action: 'CREATE',
        data: newStudent
      });
    }

    res.status(201).json(newStudent);
  } catch (error) {
    console.error('Error creating enrolment:', error);

    res.status(500).json({
      error: error.message || 'Failed to save student enrolment'
    });
  }
});

// PUT /api/students/:id
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const {
      reg_no,
      name,
      email,
      phone,
      board,
      maths,
      physics,
      chemistry,
      course_code
    } = req.body;

    const existingStudent = await db.getStudentById(id);

    if (!existingStudent) {
      return res.status(404).json({
        error: 'Student record not found'
      });
    }

    const updatedRegNo = reg_no
      ? reg_no.trim()
      : existingStudent.reg_no;

    const updatedName = name
      ? name.trim()
      : existingStudent.name;

    const updatedEmail = email
      ? email.trim()
      : existingStudent.email;

    const updatedPhone = phone
      ? phone.trim()
      : existingStudent.phone;

    const updatedBoard = board || existingStudent.board;

    const updatedMaths =
      maths !== undefined
        ? Number(maths)
        : existingStudent.maths;

    const updatedPhysics =
      physics !== undefined
        ? Number(physics)
        : existingStudent.physics;

    const updatedChemistry =
      chemistry !== undefined
        ? Number(chemistry)
        : existingStudent.chemistry;

    const updatedCourseCode =
      course_code || existingStudent.course_code;

    const evalResult = evaluateEligibility(
      updatedMaths,
      updatedPhysics,
      updatedChemistry,
      updatedCourseCode
    );

    const updatedStudent = await db.updateStudent(id, {
      reg_no: updatedRegNo,
      name: updatedName,
      email: updatedEmail,
      phone: updatedPhone,
      board: updatedBoard,
      maths: updatedMaths,
      physics: updatedPhysics,
      chemistry: updatedChemistry,
      aggregate_pct: evalResult.aggregatePct,
      cutoff_score: evalResult.cutoffScore,
      course_code: updatedCourseCode,
      status: evalResult.status,
      reason: evalResult.reason
    });

    // Real-time event
    if (req.io) {
      req.io.emit('ENROLMENT_UPDATED', updatedStudent);
      req.io.emit('DATA_CHANGED', {
        action: 'UPDATE',
        data: updatedStudent
      });
    }

    res.json(updatedStudent);
  } catch (error) {
    console.error('Error updating student:', error);

    res.status(500).json({
      error: error.message || 'Failed to update student record'
    });
  }
});

// DELETE /api/students/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const existingStudent = await db.getStudentById(id);

    if (!existingStudent) {
      return res.status(404).json({
        error: 'Student record not found'
      });
    }

    await db.deleteStudent(id);

    // Real-time event
    if (req.io) {
      req.io.emit('ENROLMENT_DELETED', {
        id: Number(id),
        reg_no: existingStudent.reg_no
      });

      req.io.emit('DATA_CHANGED', {
        action: 'DELETE',
        id: Number(id)
      });
    }

    res.json({
      message: 'Student record deleted successfully',
      id: Number(id)
    });
  } catch (error) {
    console.error('Error deleting student:', error);

    res.status(500).json({
      error: 'Failed to delete student record'
    });
  }
});

module.exports = router;