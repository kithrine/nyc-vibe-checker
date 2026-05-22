const express = require('express');
const router = express.Router();
const db = require('../db');

const BOROUGHS = ['MANHATTAN', 'BROOKLYN', 'BRONX', 'QUEENS', 'STATEN ISLAND'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function formatHour(hour) {
  if (hour == null) return 'unknown hour';
  if (hour === 0) return '12am';
  if (hour === 12) return '12pm';
  return hour < 12 ? `${hour}am` : `${hour - 12}pm`;
}

function titleCase(str) {
  return str.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

const complaintsQuery = db.prepare(`
  SELECT complaint_type, COUNT(*) as total
  FROM service_requests
  WHERE borough = ? AND created_day_of_week = ?
  GROUP BY complaint_type
  ORDER BY total DESC
  LIMIT 10
`);

const peakHourQuery = db.prepare(`
  SELECT created_hour
  FROM service_requests
  WHERE borough = ? AND created_day_of_week = ?
  GROUP BY created_hour
  ORDER BY COUNT(*) DESC
  LIMIT 1
`);

router.get('/', (req, res) => {
  const { borough, day } = req.query;

  if (!borough || !day) {
    return res.status(400).json({ error: 'borough and day query params are required' });
  }
  if (!BOROUGHS.includes(borough)) {
    return res.status(400).json({ error: `invalid borough — must be one of: ${BOROUGHS.join(', ')}` });
  }
  if (!DAYS.includes(day)) {
    return res.status(400).json({ error: `invalid day — must be one of: ${DAYS.join(', ')}` });
  }

  const complaints = complaintsQuery.all(borough, day);

  if (complaints.length === 0) {
    return res.json({
      borough,
      day,
      complaints: [],
      peakHour: null,
      headline: `No complaints on record for that day — sounds peaceful.`
    });
  }

  const peakRow = peakHourQuery.get(borough, day);
  const peakHour = peakRow ? peakRow.created_hour : null;
  const top = complaints[0].complaint_type;
  const headline = `${titleCase(borough)}'s ${day} vibe: mostly ${top}, peaking around ${formatHour(peakHour)}`;

  res.json({ borough, day, complaints, peakHour, headline });
});

module.exports = router;
