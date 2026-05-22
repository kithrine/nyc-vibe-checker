const db = require('./db');

test('connects to service_requests and returns rows', () => {
  const row = db.prepare('SELECT COUNT(*) as count FROM service_requests').get();
  expect(row.count).toBeGreaterThan(0);
});
