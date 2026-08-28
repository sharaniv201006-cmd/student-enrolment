import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config';

export default function StudentPage({ socket, students, courses, onRefresh }) {
  const [formData, setFormData] = useState({
    name: '',
    reg_no: '',
    email: '',
    phone: '',
    board: 'State Board',
    maths: '',
    physics: '',
    chemistry: '',
    course_code: 'CSE'
  });

  const [previewResult, setPreviewResult] = useState(null);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Calculate live preview as user types marks & selects course
  useEffect(() => {
    const m = parseFloat(formData.maths);
    const p = parseFloat(formData.physics);
    const c = parseFloat(formData.chemistry);

    if (!isNaN(m) && !isNaN(p) && !isNaN(c) && formData.course_code) {
      const agg = ((m + p + c) / 3).toFixed(1);
      const cutoff = (m + (p / 2) + (c / 2)).toFixed(1);

      // Find selected course rules
      const selectedCourse = courses.find(crs => crs.code === formData.course_code);
      let isSelected = true;
      let reasons = [];

      if (selectedCourse) {
        if (parseFloat(agg) < selectedCourse.min_aggregate) reasons.push(`Aggregate (${agg}%) < required ${selectedCourse.min_aggregate}%`);
        if (m < selectedCourse.min_maths) reasons.push(`Maths (${m}) < required ${selectedCourse.min_maths}`);
        if (p < selectedCourse.min_physics) reasons.push(`Physics (${p}) < required ${selectedCourse.min_physics}`);
        if (c < selectedCourse.min_chemistry) reasons.push(`Chemistry (${c}) < required ${selectedCourse.min_chemistry}`);
        if (parseFloat(cutoff) < selectedCourse.min_cutoff) reasons.push(`Cutoff (${cutoff}) < required ${selectedCourse.min_cutoff}`);

        isSelected = reasons.length === 0;
      }

      setPreviewResult({
        aggregate: agg,
        cutoff: cutoff,
        status: isSelected ? 'SELECTED' : 'NOT SELECTED',
        reason: isSelected ? `Meets all criteria for ${formData.course_code}` : reasons.join('; ')
      });
    } else {
      setPreviewResult(null);
    }
  }, [formData.maths, formData.physics, formData.chemistry, formData.course_code, courses]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit enrolment');
      }

      setSubmittedResult({
        name: data.name,
        reg_no: data.reg_no,
        course_code: data.course_code,
        aggregate: data.aggregate_pct,
        cutoff: data.cutoff_score,
        status: data.status,
        reason: data.reason
      });

      setSuccessMsg(`Enrolment submitted successfully for ${data.name} (${data.reg_no})!`);
      
      // Reset form
      setFormData({
        name: '',
        reg_no: '',
        email: '',
        phone: '',
        board: 'State Board',
        maths: '',
        physics: '',
        chemistry: '',
        course_code: courses.length > 0 ? courses[0].code : 'CSE'
      });
      setPreviewResult(null);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const displayResult = submittedResult || previewResult;

  return (
    <div>
      <h2>Student Enrolment</h2>
      <p style={{ fontSize: '13px', color: '#555' }}>
        Enter student details, 12th marks, and select course at SMVEC.
      </p>

      {errorMsg && <div className="alert-message alert-danger">Error: {errorMsg}</div>}
      {successMsg && <div className="alert-message alert-success">{successMsg}</div>}

      <form onSubmit={handleSubmit} style={{ marginBottom: '20px' }}>
        <div className="form-group">
          <label>Name:</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="e.g. Arun Kumar"
          />
        </div>

        <div className="form-group">
          <label>Register Number:</label>
          <input
            type="text"
            name="reg_no"
            value={formData.reg_no}
            onChange={handleChange}
            required
            placeholder="e.g. 1004"
          />
        </div>

        <div className="form-group">
          <label>Email:</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            placeholder="e.g. arun@example.com"
          />
        </div>

        <div className="form-group">
          <label>Phone:</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            required
            placeholder="e.g. 9876543210"
          />
        </div>

        <div className="form-group">
          <label>Board:</label>
          <select name="board" value={formData.board} onChange={handleChange}>
            <option value="State Board">State Board</option>
            <option value="CBSE">CBSE</option>
            <option value="ISC">ISC</option>
          </select>
        </div>

        <div className="form-group">
          <label>Maths:</label>
          <input
            type="number"
            name="maths"
            value={formData.maths}
            onChange={handleChange}
            min="0"
            max="100"
            required
            placeholder="0-100"
          />
        </div>

        <div className="form-group">
          <label>Physics:</label>
          <input
            type="number"
            name="physics"
            value={formData.physics}
            onChange={handleChange}
            min="0"
            max="100"
            required
            placeholder="0-100"
          />
        </div>

        <div className="form-group">
          <label>Chemistry:</label>
          <input
            type="number"
            name="chemistry"
            value={formData.chemistry}
            onChange={handleChange}
            min="0"
            max="100"
            required
            placeholder="0-100"
          />
        </div>

        <div className="form-group">
          <label>Course:</label>
          <select name="course_code" value={formData.course_code} onChange={handleChange}>
            {courses.map(c => (
              <option key={c.code} value={c.code}>
                {c.code} - {c.name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginTop: '16px' }}>
          <button type="submit" className="btn">
            [ Submit ]
          </button>
        </div>
      </form>

      {/* Result Display Box */}
      {displayResult && (
        <div className="result-box">
          <h3 style={{ margin: '0 0 10px 0' }}>Result Evaluation</h3>
          <p style={{ margin: '4px 0' }}><strong>Aggregate:</strong> {displayResult.aggregate}%</p>
          <p style={{ margin: '4px 0' }}><strong>Cutoff:</strong> {displayResult.cutoff}</p>
          <p style={{ margin: '4px 0' }}>
            <strong>Status:</strong>{' '}
            <span className={displayResult.status === 'SELECTED' ? 'badge-selected' : 'badge-not-selected'}>
              {displayResult.status}
            </span>
          </p>
          {displayResult.reason && (
            <p style={{ margin: '4px 0', fontSize: '13px', color: '#555' }}>
              <strong>Reason:</strong> {displayResult.reason}
            </p>
          )}
        </div>
      )}

      {/* Simple Student Data Page Table */}
      <hr style={{ margin: '30px 0 20px 0', border: 'none', borderTop: '1px solid #ccc' }} />
      <h3>Submitted Student Data</h3>
      <p style={{ fontSize: '12px', color: '#666', marginTop: '-4px' }}>
        ⚡ Live Real-Time Table (Updates automatically when new enrolments are added or edited by Admin)
      </p>

      <table className="simple-table">
        <thead>
          <tr>
            <th>Reg No</th>
            <th>Name</th>
            <th>Course</th>
            <th>Cutoff</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {students.length === 0 ? (
            <tr>
              <td colSpan="5" style={{ textAlign: 'center', color: '#777' }}>
                No student records found in database.
              </td>
            </tr>
          ) : (
            students.map(s => (
              <tr key={s.id}>
                <td><strong>{s.reg_no}</strong></td>
                <td>{s.name}</td>
                <td>{s.course_code}</td>
                <td>{s.cutoff_score}</td>
                <td>
                  <span className={s.status === 'SELECTED' ? 'badge-selected' : 'badge-not-selected'}>
                    {s.status}
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
