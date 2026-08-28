require('dotenv').config();

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const db = require('./database/db');
const studentRoutes = require('./routes/students');
const courseRoutes = require('./routes/courses');

const app = express();
const server = http.createServer(app);

// Socket.io
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Make Socket.io available to routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// API Routes
app.use('/api/students', studentRoutes);
app.use('/api/courses', courseRoutes);

// Database status
app.get('/api/db-status', async (req, res) => {
  try {
    const students = await db.getStudents();
    const courses = await db.getCourses();

    res.json({
      connected: true,
      databaseType: 'Supabase',
      studentsCount: students.length,
      coursesCount: courses.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Database status error:', error);

    res.status(500).json({
      connected: false,
      databaseType: 'Supabase',
      error: error.message || 'Database connection failed',
      timestamp: new Date().toISOString()
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    serverTime: new Date().toISOString()
  });
});

// Serve frontend build
const frontendBuildPath = path.join(__dirname, '../frontend/dist');

app.use(express.static(frontendBuildPath));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }

  const indexPath = path.join(frontendBuildPath, 'index.html');

  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.send(
      'SMVEC Enrolment API is running. Build frontend with "npm run build" in frontend folder to view UI.'
    );
  }
});

// Socket.io events
io.on('connection', (socket) => {
  console.log(`⚡ Client connected via WebSocket: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`🔌 Client disconnected: ${socket.id}`);
  });
});

// Start server
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log('====================================================');
  console.log(`🚀 SMVEC Enrolment Server running on http://localhost:${PORT}`);
  console.log('📡 Real-Time Socket.io Server active');
  console.log('🗄️ Database: Supabase');
  console.log('====================================================');
});