const request = require('supertest');
const app = require('../src/app');
const { getDb, closeDb } = require('../src/config/db');

let adminToken;
let userToken;
let otherUserToken;
let futureEventId;
let pastEventId;
let bookingId;

beforeAll(async () => {
  const db = await getDb();
  await db.exec('DELETE FROM bookings; DELETE FROM events; DELETE FROM users;');

  const adminRes = await request(app).post('/api/auth/register').send({
    name: 'Admin',
    email: 'admin@booktest.com',
    password: 'password123',
    role: 'admin',
  });
  adminToken = adminRes.body.token;

  const userRes = await request(app).post('/api/auth/register').send({
    name: 'Alice',
    email: 'alice@booktest.com',
    password: 'password123',
  });
  userToken = userRes.body.token;

  const otherRes = await request(app).post('/api/auth/register').send({
    name: 'Bob',
    email: 'bob@booktest.com',
    password: 'password123',
  });
  otherUserToken = otherRes.body.token;

  const futureRes = await request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      event_code: 'BK-2027-01',
      name: 'Tech Summit',
      venue: 'Vizag',
      category: 'conference',
      event_date: '2027-09-20T10:00:00.000Z',
      ticket_price: 500,
      seats_available: 10,
    });
  futureEventId = futureRes.body.id;

  const pastRes = await request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      event_code: 'BK-2020-01',
      name: 'Past Summit',
      venue: 'Vizag',
      category: 'conference',
      event_date: '2020-01-01T10:00:00.000Z',
      ticket_price: 300,
      seats_available: 10,
    });
  pastEventId = pastRes.body.id;
});

afterAll(async () => {
  await closeDb();
});

describe('Bookings API', () => {
  test('Rejects booking for a past event', async () => {
    const res = await request(app)
      .post(`/api/events/${pastEventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });
    expect(res.statusCode).toBe(400);
  });

  test('Rejects non-integer, decimal, or zero tickets', async () => {
    const zero = await request(app)
      .post(`/api/events/${futureEventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 0 });
    expect(zero.statusCode).toBe(400);

    const decimal = await request(app)
      .post(`/api/events/${futureEventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1.5 });
    expect(decimal.statusCode).toBe(400);
  });

  test('Rejects booking more tickets than available seats', async () => {
    const res = await request(app)
      .post(`/api/events/${futureEventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 50 });
    expect(res.statusCode).toBe(400);
  });

  test('User can book tickets and seats decrease', async () => {
    const res = await request(app)
      .post(`/api/events/${futureEventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });

    expect(res.statusCode).toBe(201);
    expect(res.body.tickets).toBe(3);
    expect(res.body.total_price).toBe(1500);
    expect(res.body.status).toBe('confirmed');
    bookingId = res.body.id;

    const eventsRes = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken}`);
    const ev = eventsRes.body.find((e) => e.id === futureEventId);
    expect(ev.seats_available).toBe(7);
  });

  test('Admin can add seats to an event', async () => {
    const res = await request(app)
      .post(`/api/events/${futureEventId}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 20 });

    expect(res.statusCode).toBe(200);
    expect(res.body.seats_available).toBe(27);
  });

  test('Non-admin cannot add seats', async () => {
    const res = await request(app)
      .post(`/api/events/${futureEventId}/add-seats`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ seats: 5 });

    expect(res.statusCode).toBe(403);
  });

  test('User can view their own bookings', async () => {
    const res = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].event_name).toBe('Tech Summit');
  });

  test('Blocks another user from cancelling someone else booking', async () => {
    const res = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${otherUserToken}`);
    expect(res.statusCode).toBe(403);
  });

  test('Owner can cancel booking and seats return', async () => {
    const res = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('cancelled');

    const eventsRes = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken}`);
    const ev = eventsRes.body.find((e) => e.id === futureEventId);
    expect(ev.seats_available).toBe(30);
  });

  test('Cannot cancel the same booking twice', async () => {
    const res = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.statusCode).toBe(400);
  });

  test('Cannot cancel a booking after the event has started', async () => {
    const db = await getDb();
    const user = await db.get('SELECT id FROM users WHERE email = ?', ['alice@booktest.com']);
    const insert = await db.run(
      `INSERT INTO bookings (user_id, event_id, tickets, total_price, status)
       VALUES (?, ?, 1, 300, 'confirmed')`,
      [user.id, pastEventId]
    );
    const res = await request(app)
      .post(`/api/bookings/${insert.lastID}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.statusCode).toBe(400);
  });

  test('Prevents overselling on concurrent bookings', async () => {
    const tightEvent = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        event_code: 'CONC-2027-01',
        name: 'Limited Show',
        venue: 'Delhi',
        category: 'theatre',
        event_date: '2027-11-10T18:00:00.000Z',
        ticket_price: 1000,
        seats_available: 3,
      });
    const evId = tightEvent.body.id;

    const [r1, r2] = await Promise.all([
      request(app)
        .post(`/api/events/${evId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 }),
      request(app)
        .post(`/api/events/${evId}/book`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .send({ tickets: 2 }),
    ]);

    const statuses = [r1.statusCode, r2.statusCode].sort();
    expect(statuses).toEqual([201, 400]);

    const eventsRes = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken}`);
    const ev = eventsRes.body.find((e) => e.id === evId);
    expect(ev.seats_available).toBe(1);
  });
});
