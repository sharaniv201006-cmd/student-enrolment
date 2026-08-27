const { io } = require('socket.io-client');

async function testRealtimeSync() {
  console.log('=====================================================');
  console.log('📡 REAL-TIME WEBSOCKET SYNCHRONIZATION TEST');
  console.log('=====================================================\n');

  const socket = io('http://localhost:5000');

  let resolveConnect;
  const connectPromise = new Promise(res => { resolveConnect = res; });

  socket.on('connect', () => {
    console.log(`🟢 Connected to Socket.io Server! Client ID: ${socket.id}`);
    resolveConnect();
  });

  await connectPromise;

  // Track received real-time WebSocket events
  const receivedEvents = [];

  socket.on('ENROLMENT_CREATED', (data) => {
    console.log(`⚡ [WEBSOCKET EVENT RECEIVED] ENROLMENT_CREATED: RegNo=${data.reg_no}, Name=${data.name}, Status=${data.status}`);
    receivedEvents.push({ type: 'ENROLMENT_CREATED', data });
  });

  socket.on('ENROLMENT_UPDATED', (data) => {
    console.log(`⚡ [WEBSOCKET EVENT RECEIVED] ENROLMENT_UPDATED: RegNo=${data.reg_no}, Name=${data.name}, New Status=${data.status}`);
    receivedEvents.push({ type: 'ENROLMENT_UPDATED', data });
  });

  socket.on('ENROLMENT_DELETED', (data) => {
    console.log(`⚡ [WEBSOCKET EVENT RECEIVED] ENROLMENT_DELETED: ID=${data.id}`);
    receivedEvents.push({ type: 'ENROLMENT_DELETED', data });
  });

  // Step 1: Submit Enrolment via API (Simulates Student Page submission)
  console.log('\nStep 1: Submitting new enrolment via HTTP API...');
  const newStudent = {
    reg_no: '1099',
    name: 'Realtime Tester',
    email: 'tester@example.com',
    phone: '9998887770',
    board: 'State Board',
    maths: 92,
    physics: 88,
    chemistry: 90,
    course_code: 'CSE'
  };

  const postRes = await fetch('http://localhost:5000/api/students', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newStudent)
  });
  const created = await postRes.json();
  console.log(`HTTP POST response received for ID ${created.id}`);

  // Small delay to ensure event delivery
  await new Promise(r => setTimeout(r, 500));

  // Step 2: Edit Student Marks via Admin API (Simulates Admin Page edit)
  console.log('\nStep 2: Admin editing marks via HTTP API...');
  const putRes = await fetch(`http://localhost:5000/api/students/${created.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ maths: 40, physics: 45, chemistry: 50 })
  });
  const updated = await putRes.json();
  console.log(`HTTP PUT response received. Status changed to: ${updated.status}`);

  await new Promise(r => setTimeout(r, 500));

  // Step 3: Delete Student via Admin API
  console.log('\nStep 3: Admin deleting student via HTTP API...');
  await fetch(`http://localhost:5000/api/students/${created.id}`, {
    method: 'DELETE'
  });
  console.log('HTTP DELETE response received');

  await new Promise(r => setTimeout(r, 500));

  console.log('\n-----------------------------------------------------');
  console.log(`Summary: Total WebSocket Real-time events received: ${receivedEvents.length}`);
  receivedEvents.forEach((e, idx) => console.log(` ${idx+1}. Event [${e.type}]`));

  if (receivedEvents.length === 3) {
    console.log('\n🎉 REAL-TIME WEBSOCKET SYNC VERIFIED 100% WORKING!');
  } else {
    console.error('❌ Mismatch in expected real-time events count!');
  }

  socket.disconnect();
}

testRealtimeSync().catch(console.error);
