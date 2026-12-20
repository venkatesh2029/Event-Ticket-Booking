const request = require('supertest');
const app = require('../src/app');
const { getDb, closeDb } = require('../src/config/db');

let adminToken;
let userToken;
let createdEventId;

beforeAll(async () => {
  const db = await getDb();
  await db.exec('DELETE FROM bookings; DELETE FROM events; DELETE FROM users;');

  // Create Admin
  const adminRes = await request(app).post('/api/auth/register').send({
    name: 'Admin User',
    email: 'admin@events.com',
    password: 'password123',
    role: 'admin',
  });
  adminToken = adminRes.body.token;

  // Create normal User
  const userRes = await request(app).post('/api/auth/register').send({
    name: 'Normal User',
    email: 'user@events.com',
    password: 'password123',
  });
  userToken = userRes.body.token;
});

afterAll(async () => {
  await closeDb();
});

describe('Events API', () => {
  const futureEvent = {
    event_code: 'CON-2027-01',
    name: 'Sunburn Arena',
    venue: 'Hyderabad',
    category: 'concert',
    event_date: '2027-06-15T18:00:00.000Z',
    ticket_price: 1500,
    seats_available: 100,
    description: 'Electronic music showcase.',
  };

  test('Blocks unauthenticated access to GET /api/events', async () => {
    const res = await request(app).get('/api/events');
    expect(res.statusCode).toBe(401);
  });

  test('Blocks normal user from creating an event (Admin only)', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send(futureEvent);
    expect(res.statusCode).toBe(403);
  });

  test('Admin can create an event', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(futureEvent);

    expect(res.statusCode).toBe(201);
    expect(res.body.event_code).toBe(futureEvent.event_code);
    expect(res.body.description).toBe(futureEvent.description);
    createdEventId = res.body.id;
  });

  test('Rejects duplicate event_code', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(futureEvent);
    expect(res.statusCode).toBe(409);
  });

  test('GET /api/events returns only upcoming events', async () => {
    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        ...futureEvent,
        event_code: 'PAST-2020-01',
        name: 'Old Concert',
        event_date: '2020-01-01T10:00:00.000Z',
      });

    const res = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].event_code).toBe('CON-2027-01');
  });

  test('GET /api/events/search filters by category, price, inclusive endDate, and upcoming', async () => {
    const res = await request(app)
      .get('/api/events/search?category=concert&maxPrice=2000&endDate=2027-06-15&upcoming=true')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].event_code).toBe('CON-2027-01');
  });

  test('Admin update rejects negative price and duplicate event_code', async () => {
    const badPrice = await request(app)
      .put(`/api/events/${createdEventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ticket_price: -50 });
    expect(badPrice.statusCode).toBe(400);

    const dupCode = await request(app)
      .put(`/api/events/${createdEventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ event_code: 'PAST-2020-01' });
    expect(dupCode.statusCode).toBe(409);
  });

  test('Admin can update an event', async () => {
    const res = await request(app)
      .put(`/api/events/${createdEventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ venue: 'Vijayawada', ticket_price: 1800 });

    expect(res.statusCode).toBe(200);
    expect(res.body.venue).toBe('Vijayawada');
    expect(res.body.ticket_price).toBe(1800);
  });

  test('Admin can delete an event', async () => {
    const res = await request(app)
      .delete(`/api/events/${createdEventId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
  });
});
