const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const db = require('./database/db');

const studentRoutes = require('./routes/students');
const courseRoutes = require('./routes/courses');

const app = express();
const server = http.createServer(app);

// Setup Socket.io with CORS enabled for frontend connection
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Inject Socket.io into Request object for API routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Register API Routes
app.use('/api/students', studentRoutes);
app.use('/api/courses', courseRoutes);

// Database Connection & Health Verification Endpoint
app.get('/api/db-status', (req, res) => {
  try {
    const students = db.getStudents();
    const courses = db.getCourses();
    res.json({
      connected: true,
      databaseType: 'Persistent File-Backed Database (enrolments.json)',
      studentsCount: students.length,
      coursesCount: courses.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      connected: false,
      error: error.message
    });
  }
});

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', serverTime: new Date().toISOString() });
});

// Serve frontend static build files in production deployment
const frontendBuildPath = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontendBuildPath));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  const indexPath = path.join(frontendBuildPath, 'index.html');
  if (require('fs').existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.send('SMVEC Enrolment API is running. Build frontend with "npm run build" in frontend folder to view UI.');
  }
});

// Socket.io Connection Event Handlers
io.on('connection', (socket) => {
  console.log(`⚡ Client connected via WebSocket: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`🔌 Client disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 SMVEC Enrolment Server running on http://localhost:${PORT}`);
  console.log(`📡 Real-Time Socket.io Server active`);
  console.log(`====================================================`);
});
