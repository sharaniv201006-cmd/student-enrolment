import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import StudentPage from './components/StudentPage';
import AdminPage from './components/AdminPage';
import { API_BASE_URL } from './config';

// Initialize Socket.io connection
const socket = io(API_BASE_URL || undefined);

export default function App() {
  const [activeTab, setActiveTab] = useState('student');
  const [isSocketConnected, setIsSocketConnected] = useState(socket.connected);
  const [dbStatus, setDbStatus] = useState({ connected: false, studentsCount: 0 });
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch initial student, course, and DB connection status
  const fetchData = async () => {
    try {
      const [resStudents, resCourses, resDbStatus] = await Promise.all([
        fetch(`${API_BASE_URL}/api/students`),
        fetch(`${API_BASE_URL}/api/courses`),
        fetch(`${API_BASE_URL}/api/db-status`)
      ]);

      if (resStudents.ok && resCourses.ok) {
        const studentsData = await resStudents.json();
        const coursesData = await resCourses.json();
        setStudents(studentsData);
        setCourses(coursesData);
      }

      if (resDbStatus.ok) {
        const dbData = await resDbStatus.json();
        setDbStatus(dbData);
      }
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    function onConnect() {
      setIsSocketConnected(true);
    }

    function onDisconnect() {
      setIsSocketConnected(false);
    }

    function onEnrolmentCreated(newStudent) {
      setStudents(prev => [newStudent, ...prev.filter(s => s.id !== newStudent.id)]);
      fetchData();
    }

    function onEnrolmentUpdated(updatedStudent) {
      setStudents(prev => prev.map(s => s.id === updatedStudent.id ? updatedStudent : s));
      fetchData();
    }

    function onEnrolmentDeleted({ id }) {
      setStudents(prev => prev.filter(s => s.id !== id));
      fetchData();
    }

    function onDataChanged() {
      fetchData();
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('ENROLMENT_CREATED', onEnrolmentCreated);
    socket.on('ENROLMENT_UPDATED', onEnrolmentUpdated);
    socket.on('ENROLMENT_DELETED', onEnrolmentDeleted);
    socket.on('DATA_CHANGED', onDataChanged);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('ENROLMENT_CREATED', onEnrolmentCreated);
      socket.off('ENROLMENT_UPDATED', onEnrolmentUpdated);
      socket.off('ENROLMENT_DELETED', onEnrolmentDeleted);
      socket.off('DATA_CHANGED', onDataChanged);
    };
  }, []);

  return (
    <div className="container">
      <header>
        <div>
          <h1 style={{ fontSize: '22px', marginBottom: '4px' }}>SMVEC College Course Enrolment</h1>
          <p style={{ margin: 0, fontSize: '12px', color: '#666' }}>
            Sri Manakula Vinayagar Engineering College • Admission Portal
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {/* Database Connection Status Badge */}
          <span className={`status-indicator ${dbStatus.connected ? 'status-online' : 'status-offline'}`}>
            {dbStatus.connected ? `💾 DB Connected (${dbStatus.studentsCount} Records)` : '❌ DB Disconnected'}
          </span>

          {/* WebSocket Connection Status Badge */}
          <span className={`status-indicator ${isSocketConnected ? 'status-online' : 'status-offline'}`}>
            {isSocketConnected ? '🟢 Live Real-Time' : '🔴 Connecting...'}
          </span>
        </div>
      </header>

      {/* Simple Navigation Tabs */}
      <div className="nav-tabs">
        <button
          className={activeTab === 'student' ? 'active' : ''}
          onClick={() => setActiveTab('student')}
        >
          Student Enrolment Page
        </button>
        <button
          className={activeTab === 'admin' ? 'active' : ''}
          onClick={() => setActiveTab('admin')}
        >
          Admin Page (DB Editor)
        </button>
      </div>

      {loading ? (
        <p>Loading database records...</p>
      ) : (
        <>
          {activeTab === 'student' && (
            <StudentPage
              socket={socket}
              students={students}
              courses={courses}
              onRefresh={fetchData}
            />
          )}

          {activeTab === 'admin' && (
            <AdminPage
              students={students}
              courses={courses}
              onRefresh={fetchData}
            />
          )}
        </>
      )}
    </div>
  );
}
