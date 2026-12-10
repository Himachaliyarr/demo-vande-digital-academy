import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { randomBytes } from 'node:crypto';
import Admin from '../models/Admin.js';
import { loginSchema, validate } from '../validators/schemas.js';
import { requireAuth, requireCsrf } from '../middleware/auth.js';

const router = Router();
const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false, message: { message: 'Too many login attempts. Please try again later.' } });
const cookieOptions = { secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/api', maxAge: 8 * 60 * 60 * 1000 };
router.post('/login', loginLimit, validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email }).select('+passwordHash');
    if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) return res.status(401).json({ message: 'Invalid email or password' });
    const token = jwt.sign(
      { sub: admin._id.toString(), role: admin.role, name: admin.name },
      process.env.JWT_SECRET,
      { expiresIn: '8h', algorithm: 'HS256', issuer: process.env.JWT_ISSUER || 'vande-academy-api', audience: process.env.JWT_AUDIENCE || 'vande-academy-admin' },
    );
    const csrfToken = randomBytes(32).toString('hex');
    res.cookie('vande_admin_session', token, { ...cookieOptions, httpOnly: true });
    res.cookie('vande_csrf', csrfToken, { ...cookieOptions, httpOnly: false, path: '/' });
    res.setHeader('Cache-Control', 'no-store');
    return res.json({ csrfToken, admin: { name: admin.name, email: admin.email, role: admin.role } });
  } catch (error) { return next(error); }
});
router.post('/logout', requireAuth, requireCsrf, (req, res) => {
  res.clearCookie('vande_admin_session', { ...cookieOptions, maxAge: undefined });
  res.clearCookie('vande_csrf', { ...cookieOptions, path: '/', maxAge: undefined, httpOnly: false });
  res.status(204).end();
});
export default router;
