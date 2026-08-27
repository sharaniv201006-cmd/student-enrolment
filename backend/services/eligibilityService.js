const db = require('../database/db');

function evaluateEligibility(maths, physics, chemistry, courseCode) {
  const m = Number(maths) || 0;
  const p = Number(physics) || 0;
  const c = Number(chemistry) || 0;

  // Calculate aggregate & cutoff
  const aggregatePct = Number(((m + p + c) / 3).toFixed(2));
  const cutoffScore = Number((m + (p / 2) + (c / 2)).toFixed(1));

  // Retrieve course eligibility rules from DB
  const course = db.getCourseByCode(courseCode);

  if (!course) {
    return {
      aggregatePct,
      cutoffScore,
      status: 'NOT SELECTED',
      reason: `Invalid course selection: ${courseCode}`
    };
  }

  const failures = [];

  if (aggregatePct < course.min_aggregate) {
    failures.push(`Aggregate (${aggregatePct}%) is below minimum required ${course.min_aggregate}%`);
  }
  if (m < course.min_maths) {
    failures.push(`Maths score (${m}) is below minimum required ${course.min_maths}`);
  }
  if (p < course.min_physics) {
    failures.push(`Physics score (${p}) is below minimum required ${course.min_physics}`);
  }
  if (c < course.min_chemistry) {
    failures.push(`Chemistry score (${c}) is below minimum required ${course.min_chemistry}`);
  }
  if (cutoffScore < course.min_cutoff) {
    failures.push(`Cutoff score (${cutoffScore}) is below minimum required ${course.min_cutoff}`);
  }

  if (failures.length === 0) {
    return {
      aggregatePct,
      cutoffScore,
      status: 'SELECTED',
      reason: `Meets all eligibility criteria for ${course.code} (${course.name})`
    };
  } else {
    return {
      aggregatePct,
      cutoffScore,
      status: 'NOT SELECTED',
      reason: failures.join('; ')
    };
  }
}

module.exports = {
  evaluateEligibility
};
