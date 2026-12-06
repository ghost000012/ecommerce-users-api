import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { pool, initDb } from '../db.js';

describe('POST /users Integration Test', () => {
  const testEmail = 'integration.test.user@example.com';

  beforeAll(async () => {
    await initDb();
    await pool.query('DELETE FROM users WHERE email = $1', [testEmail]);
  });

  afterEach(async () => {
    await pool.query('DELETE FROM users WHERE email = $1', [testEmail]);
  });

  afterAll(async () => {
    await pool.end();
  });

  it('should create a new user, store it in PostgreSQL, and clean up afterwards', async () => {
    const newUser = {
      name: 'Ali Khan',
      email: testEmail,
      password: 'StrongPassword123!',
    };

    const response = await request(app)
      .post('/users')
      .send(newUser)
      .expect(201);

    expect(response.body.user).toBeDefined();
    expect(response.body.user.name).toBe(newUser.name);
    expect(response.body.user.email).toBe(newUser.email);
    expect(response.body.user.id).toBeDefined();

    const dbResult = await pool.query(
      'SELECT id, name, email FROM users WHERE email = $1',
      [testEmail]
    );

    expect(dbResult.rows.length).toBe(1);
    expect(dbResult.rows[0].name).toBe(newUser.name);
    expect(dbResult.rows[0].email).toBe(newUser.email);
  });
});