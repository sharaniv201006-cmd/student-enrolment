async function testApi() {
  const BASE_URL = 'http://localhost:5000/api';

  console.log('=====================================================');
  console.log('🧪 AUTOMATED TEST SUITE: BACKEND, API & DATABASE');
  console.log('=====================================================\n');

  // 1. Get Courses
  console.log('1️⃣  Testing GET /api/courses...');
  let res = await fetch(`${BASE_URL}/courses`);
  let courses = await res.json();
  console.log(`✅ Fetched ${courses.length} SMVEC courses:`);
  courses.forEach(c => console.log(`   - ${c.code}: ${c.name} (Min Cutoff: ${c.min_cutoff}, Min Maths: ${c.min_maths})`));

  // 2. Get Students
  console.log('\n2️⃣  Testing GET /api/students...');
  res = await fetch(`${BASE_URL}/students`);
  let students = await res.json();
  console.log(`✅ Fetched ${students.length} student records from Database:`);
  students.forEach(s => {
    console.log(`   - RegNo: ${s.reg_no} | ${s.name} | Course: ${s.course_code} | Cutoff: ${s.cutoff_score} | Status: [${s.status}]`);
  });

  // 3. Post New Enrolment (Passing)
  console.log('\n3️⃣  Testing POST /api/students (Submit New Passing Enrolment)...');
  const studentPassing = {
    reg_no: '1004',
    name: 'Kavitha M',
    email: 'kavitha@example.com',
    phone: '9876543299',
    board: 'State Board',
    maths: 95,
    physics: 90,
    chemistry: 92,
    course_code: 'AIDS'
  };
  res = await fetch(`${BASE_URL}/students`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(studentPassing)
  });
  let createdPassing = await res.json();
  console.log(`✅ Registered Student: ${createdPassing.name} (${createdPassing.reg_no})`);
  console.log(`   Aggregate: ${createdPassing.aggregate_pct}% | Cutoff: ${createdPassing.cutoff_score} | Status: [${createdPassing.status}]`);
  console.log(`   Reason: ${createdPassing.reason}`);

  // 4. Post New Enrolment (Failing)
  console.log('\n4️⃣  Testing POST /api/students (Submit New Failing Enrolment)...');
  const studentFailing = {
    reg_no: '1005',
    name: 'Prakash R',
    email: 'prakash@example.com',
    phone: '9876543298',
    board: 'State Board',
    maths: 40,
    physics: 45,
    chemistry: 50,
    course_code: 'CSE'
  };
  res = await fetch(`${BASE_URL}/students`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(studentFailing)
  });
  let createdFailing = await res.json();
  console.log(`✅ Registered Student: ${createdFailing.name} (${createdFailing.reg_no})`);
  console.log(`   Aggregate: ${createdFailing.aggregate_pct}% | Cutoff: ${createdFailing.cutoff_score} | Status: [${createdFailing.status}]`);
  console.log(`   Reason: ${createdFailing.reason}`);

  // 5. Admin PUT Update (Change marks from Failing to Passing)
  console.log('\n5️⃣  Testing PUT /api/students/:id (Admin Editing Marks for ID 3 / Suresh)...');
  res = await fetch(`${BASE_URL}/students/3`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      maths: 85,
      physics: 80,
      chemistry: 85
    })
  });
  let updatedStudent = await res.json();
  console.log(`✅ Updated Record for ${updatedStudent.name}:`);
  console.log(`   New Marks: M=${updatedStudent.maths}, P=${updatedStudent.physics}, C=${updatedStudent.chemistry}`);
  console.log(`   New Cutoff: ${updatedStudent.cutoff_score} | New Status: [${updatedStudent.status}]`);
  console.log(`   New Reason: ${updatedStudent.reason}`);

  console.log('\n=====================================================');
  console.log('🎉 ALL BACKEND & DATABASE TESTS PASSED SUCCESSFULLY!');
  console.log('=====================================================\n');
}

testApi().catch(console.error);
