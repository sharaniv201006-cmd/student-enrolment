import React, { useState } from 'react';
import { API_BASE_URL } from '../config';

export default function AdminPage({ students, courses, onRefresh }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  const [addFormData, setAddFormData] = useState({
    reg_no: '',
    name: '',
    email: '',
    phone: '',
    board: 'State Board',
    maths: '80',
    physics: '80',
    chemistry: '80',
    course_code: 'CSE'
  });

  const [editFormData, setEditFormData] = useState({});
  const [alertMsg, setAlertMsg] = useState({ type: '', text: '' });

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setAlertMsg({ type: '', text: '' });

    try {
      const res = await fetch(`${API_BASE_URL}/api/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addFormData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add student');

      setAlertMsg({ type: 'success', text: `Student ${data.name} (${data.reg_no}) added successfully!` });
      setShowAddModal(false);
      setAddFormData({
        reg_no: '',
        name: '',
        email: '',
        phone: '',
        board: 'State Board',
        maths: '80',
        physics: '80',
        chemistry: '80',
        course_code: 'CSE'
      });
    } catch (err) {
      setAlertMsg({ type: 'danger', text: err.message });
    }
  };

  const startEditing = (student) => {
    setEditingStudent(student.id);
    setEditFormData({
      reg_no: student.reg_no,
      name: student.name,
      email: student.email,
      phone: student.phone,
      board: student.board,
      maths: student.maths,
      physics: student.physics,
      chemistry: student.chemistry,
      course_code: student.course_code
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setAlertMsg({ type: '', text: '' });

    try {
      const res = await fetch(`${API_BASE_URL}/api/students/${editingStudent}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update student');

      setAlertMsg({ type: 'success', text: `Updated record for ${data.name} (${data.reg_no})! Status is now: ${data.status}` });
      setEditingStudent(null);
    } catch (err) {
      setAlertMsg({ type: 'danger', text: err.message });
    }
  };

  const handleDelete = async (student) => {
    if (!window.confirm(`Are you sure you want to delete ${student.name} (${student.reg_no})?`)) {
      return;
    }

    setAlertMsg({ type: '', text: '' });
    try {
      const res = await fetch(`${API_BASE_URL}/api/students/${student.id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete student');

      setAlertMsg({ type: 'success', text: `Student record (${student.reg_no}) deleted successfully!` });
    } catch (err) {
      setAlertMsg({ type: 'danger', text: err.message });
    }
  };

  return (
    <div>
      <h2>Admin Panel - Real-Time Database Editor</h2>
      <p style={{ fontSize: '13px', color: '#555' }}>
        Modify database records directly. Any change saved here updates the SQLite DB and streams live to the Student Page!
      </p>

      {alertMsg.text && (
        <div className={`alert-message alert-${alertMsg.type}`}>
          {alertMsg.text}
        </div>
      )}

      <div style={{ marginBottom: '16px' }}>
        <button className="btn" onClick={() => setShowAddModal(!showAddModal)}>
          {showAddModal ? '[ Close Add Form ]' : '[ + Add Student ]'}
        </button>
      </div>

      {/* Add Student Form */}
      {showAddModal && (
        <div style={{ background: '#eef2f7', padding: '16px', borderRadius: '4px', marginBottom: '20px', border: '1px solid #bcccdc' }}>
          <h3>Add New Student Record</h3>
          <form onSubmit={handleAddSubmit}>
            <div className="form-group">
              <label>Reg No:</label>
              <input type="text" value={addFormData.reg_no} onChange={e => setAddFormData({ ...addFormData, reg_no: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Name:</label>
              <input type="text" value={addFormData.name} onChange={e => setAddFormData({ ...addFormData, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Email:</label>
              <input type="email" value={addFormData.email} onChange={e => setAddFormData({ ...addFormData, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Phone:</label>
              <input type="text" value={addFormData.phone} onChange={e => setAddFormData({ ...addFormData, phone: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Maths:</label>
              <input type="number" value={addFormData.maths} onChange={e => setAddFormData({ ...addFormData, maths: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Physics:</label>
              <input type="number" value={addFormData.physics} onChange={e => setAddFormData({ ...addFormData, physics: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Chemistry:</label>
              <input type="number" value={addFormData.chemistry} onChange={e => setAddFormData({ ...addFormData, chemistry: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Course:</label>
              <select value={addFormData.course_code} onChange={e => setAddFormData({ ...addFormData, course_code: e.target.value })}>
                {courses.map(c => <option key={c.code} value={c.code}>{c.code} - {c.name}</option>)}
              </select>
            </div>
            <button type="submit" className="btn">[ Save to Database ]</button>
          </form>
        </div>
      )}

      {/* Edit Student Modal / Inline Overlay */}
      {editingStudent && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h3>Edit Student Database Record (ID: {editingStudent})</h3>
            <form onSubmit={handleEditSubmit}>
              <div className="form-group">
                <label>Reg No:</label>
                <input type="text" value={editFormData.reg_no} onChange={e => setEditFormData({ ...editFormData, reg_no: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Name:</label>
                <input type="text" value={editFormData.name} onChange={e => setEditFormData({ ...editFormData, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Maths Mark:</label>
                <input type="number" value={editFormData.maths} onChange={e => setEditFormData({ ...editFormData, maths: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Physics Mark:</label>
                <input type="number" value={editFormData.physics} onChange={e => setEditFormData({ ...editFormData, physics: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Chemistry Mark:</label>
                <input type="number" value={editFormData.chemistry} onChange={e => setEditFormData({ ...editFormData, chemistry: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Course:</label>
                <select value={editFormData.course_code} onChange={e => setEditFormData({ ...editFormData, course_code: e.target.value })}>
                  {courses.map(c => <option key={c.code} value={c.code}>{c.code} - {c.name}</option>)}
                </select>
              </div>

              <div style={{ marginTop: '16px', display: 'flex', gap: '10px' }}>
                <button type="submit" className="btn">[ Save & Sync ]</button>
                <button type="button" className="btn btn-secondary" onClick={() => setEditingStudent(null)}>[ Cancel ]</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Student Table */}
      <table className="simple-table">
        <thead>
          <tr>
            <th>Reg No</th>
            <th>Name</th>
            <th>Course</th>
            <th>Maths</th>
            <th>Physics</th>
            <th>Chem</th>
            <th>Cutoff</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.length === 0 ? (
            <tr>
              <td colSpan="9" style={{ textAlign: 'center' }}>No student records in database.</td>
            </tr>
          ) : (
            students.map(s => (
              <tr key={s.id}>
                <td><strong>{s.reg_no}</strong></td>
                <td>{s.name}</td>
                <td>{s.course_code}</td>
                <td>{s.maths}</td>
                <td>{s.physics}</td>
                <td>{s.chemistry}</td>
                <td>{s.cutoff_score}</td>
                <td>
                  <span className={s.status === 'SELECTED' ? 'badge-selected' : 'badge-not-selected'}>
                    {s.status}
                  </span>
                </td>
                <td>
                  <button className="btn btn-sm" onClick={() => startEditing(s)}>Edit</button>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(s)}>Delete</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
