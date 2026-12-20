const request = require('supertest');
const app = require('../src/app');
const { getDb, closeDb } = require('../src/config/db');

beforeAll(async () => {
  const db = await getDb();
  await db.exec('DELETE FROM bookings; DELETE FROM events; DELETE FROM users;');
});

afterAll(async () => {
  await closeDb();
});

describe('Auth API', () => {
  const testUser = {
    name: 'Venkatesh',
    email: 'venkatesh@example.com',
    password: 'password123',
  };
  let userToken;

  test('POST /api/auth/register creates a new user and returns JWT', async () => {
    const res = await request(app).post('/api/auth/register').send(testUser);

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe(testUser.email);
    expect(res.body.user.role).toBe('user');
    expect(res.body.user.password).toBeUndefined();
    userToken = res.body.token;
  });

  test('POST /api/auth/register rejects invalid email or short password', async () => {
    const badEmail = await request(app).post('/api/auth/register').send({
      name: 'Bad Email',
      email: 'not-an-email',
      password: 'password123',
    });
    expect(badEmail.statusCode).toBe(400);

    const shortPass = await request(app).post('/api/auth/register').send({
      name: 'Short Pass',
      email: 'short@example.com',
      password: '123',
    });
    expect(shortPass.statusCode).toBe(400);
  });

  test('POST /api/auth/register rejects duplicate email (case-insensitive)', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...testUser, email: testUser.email.toUpperCase() });

    expect(res.statusCode).toBe(409);
  });

  test('POST /api/auth/login succeeds with valid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: testUser.email,
      password: testUser.password,
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
  });

  test('POST /api/auth/login rejects wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: testUser.email,
      password: 'wrongpassword',
    });

    expect(res.statusCode).toBe(401);
  });

  test('GET /api/auth/me returns the logged-in user profile', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.user.email).toBe(testUser.email);
    expect(res.body.user.password).toBeUndefined();
  });

  test('GET /api/auth/me blocks missing token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
  });
});
