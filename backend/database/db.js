const fs = require('fs');
const path = require('path');

const dbFilePath = path.join(__dirname, 'enrolments.json');

const defaultCourses = [
  { id: 1, code: 'CSE', name: 'B.Tech Computer Science & Engineering', min_aggregate: 60.0, min_maths: 60.0, min_physics: 55.0, min_chemistry: 50.0, min_cutoff: 140.0 },
  { id: 2, code: 'AIDS', name: 'B.Tech Artificial Intelligence & Data Science', min_aggregate: 65.0, min_maths: 65.0, min_physics: 60.0, min_chemistry: 50.0, min_cutoff: 150.0 },
  { id: 3, code: 'IT', name: 'B.Tech Information Technology', min_aggregate: 60.0, min_maths: 55.0, min_physics: 50.0, min_chemistry: 45.0, min_cutoff: 135.0 },
  { id: 4, code: 'ECE', name: 'B.Tech Electronics & Communication Engineering', min_aggregate: 55.0, min_maths: 50.0, min_physics: 45.0, min_chemistry: 45.0, min_cutoff: 130.0 },
  { id: 5, code: 'EEE', name: 'B.Tech Electrical & Electronics Engineering', min_aggregate: 50.0, min_maths: 45.0, min_physics: 45.0, min_chemistry: 40.0, min_cutoff: 120.0 },
  { id: 6, code: 'MECH', name: 'B.Tech Mechanical Engineering', min_aggregate: 50.0, min_maths: 45.0, min_physics: 45.0, min_chemistry: 40.0, min_cutoff: 115.0 },
  { id: 7, code: 'CIVIL', name: 'B.Tech Civil Engineering', min_aggregate: 50.0, min_maths: 45.0, min_physics: 45.0, min_chemistry: 40.0, min_cutoff: 110.0 }
];

const defaultStudents = [
  { id: 1, reg_no: '1001', name: 'Arun Kumar', email: 'arun@example.com', phone: '9876543210', board: 'State Board', maths: 90, physics: 85, chemistry: 88, aggregate_pct: 87.67, cutoff_score: 176.5, course_code: 'CSE', status: 'SELECTED', reason: 'Meets all criteria for CSE', created_at: new Date().toISOString() },
  { id: 2, reg_no: '1002', name: 'Ravi Shankar', email: 'ravi@example.com', phone: '9876543211', board: 'CBSE', maths: 70, physics: 65, chemistry: 75, aggregate_pct: 70.00, cutoff_score: 140.0, course_code: 'ECE', status: 'SELECTED', reason: 'Meets all criteria for ECE', created_at: new Date().toISOString() },
  { id: 3, reg_no: '1003', name: 'Suresh Kumar', email: 'suresh@example.com', phone: '9876543212', board: 'State Board', maths: 45, physics: 50, chemistry: 55, aggregate_pct: 50.00, cutoff_score: 97.5, course_code: 'CSE', status: 'NOT SELECTED', reason: 'Maths score (45) is below required 60; Cutoff (97.5) is below required 140.0', created_at: new Date().toISOString() }
];

function loadDatabase() {
  if (!fs.existsSync(dbFilePath)) {
    const initialData = {
      nextStudentId: 4,
      courses: defaultCourses,
      students: defaultStudents
    };
    saveDatabase(initialData);
    return initialData;
  }

  try {
    const fileContent = fs.readFileSync(dbFilePath, 'utf8');
    return JSON.parse(fileContent);
  } catch (err) {
    console.error('Error reading database file, resetting to initial state:', err);
    const initialData = {
      nextStudentId: 4,
      courses: defaultCourses,
      students: defaultStudents
    };
    saveDatabase(initialData);
    return initialData;
  }
}

function saveDatabase(data) {
  try {
    fs.writeFileSync(dbFilePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to save database file:', err);
  }
}

// Database Helper API
const db = {
  getCourses: () => {
    const data = loadDatabase();
    return data.courses;
  },

  getCourseByCode: (code) => {
    const data = loadDatabase();
    return data.courses.find(c => c.code === code);
  },

  getStudents: () => {
    const data = loadDatabase();
    return data.students;
  },

  getStudentById: (id) => {
    const data = loadDatabase();
    return data.students.find(s => s.id === Number(id));
  },

  getStudentByRegNo: (regNo) => {
    const data = loadDatabase();
    return data.students.find(s => s.reg_no === String(regNo).trim());
  },

  insertStudent: (studentData) => {
    const data = loadDatabase();
    const newStudent = {
      id: data.nextStudentId++,
      ...studentData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    data.students.unshift(newStudent);
    saveDatabase(data);
    return newStudent;
  },

  updateStudent: (id, updateFields) => {
    const data = loadDatabase();
    const index = data.students.findIndex(s => s.id === Number(id));
    if (index === -1) return null;

    data.students[index] = {
      ...data.students[index],
      ...updateFields,
      updated_at: new Date().toISOString()
    };
    saveDatabase(data);
    return data.students[index];
  },

  deleteStudent: (id) => {
    const data = loadDatabase();
    const initialLen = data.students.length;
    data.students = data.students.filter(s => s.id !== Number(id));
    if (data.students.length < initialLen) {
      saveDatabase(data);
      return true;
    }
    return false;
  }
};

module.exports = db;
