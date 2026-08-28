require('dotenv').config();

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

console.log('Supabase URL:', supabaseUrl ? 'FOUND' : 'MISSING');
console.log('Supabase Key:', supabaseKey ? 'FOUND' : 'MISSING');

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Supabase configuration missing. Check SUPABASE_URL and SUPABASE_KEY in backend/.env'
  );
}

const supabase = createClient(supabaseUrl, supabaseKey);

const db = {

  // Get all courses
  getCourses: async () => {
    const { data, error } = await supabase
      .from('Course')
      .select('*')
      .order('id');

    if (error) throw error;
    return data;
  },

  // Get course by code
  getCourseByCode: async (code) => {
    const { data, error } = await supabase
      .from('Course')
      .select('*')
      .eq('code', code)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  // Get all students
  getStudents: async () => {
    const { data, error } = await supabase
      .from('Students')
      .select('*')
      .order('id', { ascending: false });

    if (error) throw error;
    return data;
  },

  // Get student by ID
  getStudentById: async (id) => {
    const { data, error } = await supabase
      .from('Students')
      .select('*')
      .eq('id', Number(id))
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  // Get student by register number
  getStudentByRegNo: async (regNo) => {
    const { data, error } = await supabase
      .from('Students')
      .select('*')
      .eq('reg_no', String(regNo).trim())
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  // Insert new student
  insertStudent: async (studentData) => {
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from('Students')
      .insert({
        ...studentData,
        created_at: now,
        updated_at: now
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Update student
  updateStudent: async (id, updateFields) => {
    const { data, error } = await supabase
      .from('Students')
      .update({
        ...updateFields,
        updated_at: new Date().toISOString()
      })
      .eq('id', Number(id))
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Delete student
  deleteStudent: async (id) => {
    const { data, error } = await supabase
      .from('Students')
      .delete()
      .eq('id', Number(id))
      .select();

    if (error) throw error;
    return data.length > 0;
  }

};

module.exports = db;