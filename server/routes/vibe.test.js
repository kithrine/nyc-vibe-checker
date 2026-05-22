const request = require('supertest');
const app = require('../index');

describe('GET /api/vibe', () => {
  test('returns 400 when borough is missing', async () => {
    const res = await request(app).get('/api/vibe?day=Friday');
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  test('returns 400 when day is missing', async () => {
    const res = await request(app).get('/api/vibe?borough=BROOKLYN');
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  test('returns 400 for invalid borough', async () => {
    const res = await request(app).get('/api/vibe?borough=NARNIA&day=Friday');
    expect(res.status).toBe(400);
  });

  test('returns 400 for invalid day', async () => {
    const res = await request(app).get('/api/vibe?borough=BROOKLYN&day=Funday');
    expect(res.status).toBe(400);
  });

  test('returns 200 with correct shape for valid params', async () => {
    const res = await request(app).get('/api/vibe?borough=BROOKLYN&day=Friday');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('borough', 'BROOKLYN');
    expect(res.body).toHaveProperty('day', 'Friday');
    expect(res.body).toHaveProperty('complaints');
    expect(res.body).toHaveProperty('peakHour');
    expect(res.body).toHaveProperty('headline');
  });

  test('complaints is a non-empty array with complaint_type and total', async () => {
    const res = await request(app).get('/api/vibe?borough=BROOKLYN&day=Friday');
    expect(res.body.complaints.length).toBeGreaterThan(0);
    expect(res.body.complaints[0]).toHaveProperty('complaint_type');
    expect(res.body.complaints[0]).toHaveProperty('total');
  });

  test('headline mentions the borough and day', async () => {
    const res = await request(app).get('/api/vibe?borough=BROOKLYN&day=Friday');
    expect(res.body.headline).toContain("Brooklyn's");
    expect(res.body.headline).toContain('Friday');
  });

  test('works for STATEN ISLAND (borough with a space)', async () => {
    const res = await request(app).get('/api/vibe?borough=STATEN%20ISLAND&day=Monday');
    expect(res.status).toBe(200);
  });
});
