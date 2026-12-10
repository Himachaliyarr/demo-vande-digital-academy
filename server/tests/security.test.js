import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { leadSchema, loginSchema, courseSchema } from '../src/validators/schemas.js';
import Course from '../src/models/Course.js';

describe('request validation', () => {
  it('accepts a valid enquiry without mutating its copy', () => {
    const parsed = leadSchema.safeParse({ name: 'A Student', phone: '9876543210', course: 'Video Editing Mastery' });
    expect(parsed.success).toBe(true);
    expect(parsed.data.name).toBe('A Student');
  });
  it('rejects malformed phone numbers and unexpected operator fields', () => {
    expect(leadSchema.safeParse({ name: 'A Student', phone: '123', '$where': 'this.password' }).success).toBe(false);
  });
  it('rejects NoSQL operator keys in course payloads', () => {
    expect(courseSchema.safeParse({ slug: 'sample-course', title: 'Sample', active: { $ne: false } }).success).toBe(false);
  });
  it('normalizes login email and rejects unknown properties', () => {
    expect(loginSchema.parse({ email: 'ADMIN@EXAMPLE.COM', password: 'example-password' }).email).toBe('admin@example.com');
    expect(loginSchema.safeParse({ email: 'admin@example.com', password: 'x', role: 'admin' }).success).toBe(false);
  });
});

describe('API security middleware', () => {
  it('returns health status and security headers', async () => {
    const response = await request(app).get('/api/health').expect(200);
    expect(response.body.status).toBe('ok');
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-frame-options']).toBe('DENY');
  });
  it('rejects invalid enquiry payloads before database access', async () => {
    await request(app).post('/api/leads').send({ name: 'A Student', phone: 'bad' }).expect(400);
  });
  it('returns the active course collection from the course API', async () => {
    vi.spyOn(Course, 'find').mockReturnValue({ sort: vi.fn().mockResolvedValue([{ slug: 'test-course', title: 'Test course' }]) });
    const response = await request(app).get('/api/courses').expect(200);
    expect(response.body[0].slug).toBe('test-course');
  });
  it('rejects an unapproved browser origin', async () => {
    await request(app).get('/api/health').set('Origin', 'https://untrusted.example').expect(403);
  });
  it('applies the public enquiry burst limit', async () => {
    for (let attempt = 0; attempt < 7; attempt += 1) {
      await request(app).post('/api/leads').send({ name: 'Test', phone: 'bad' }).expect(400);
    }
    await request(app).post('/api/leads').send({ name: 'Test', phone: 'bad' }).expect(429);
  });
});
