import jwt from 'jsonwebtoken';
import { timingSafeEqual } from 'node:crypto';

function readCookie(req, name) {
  const cookieHeader = req.headers.cookie || '';
  const pair = cookieHeader.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return pair ? decodeURIComponent(pair.slice(name.length + 1)) : '';
}

export function requireAuth(req, res, next) {
  try {
    const token = readCookie(req, 'vande_admin_session');
    if (!token) return res.status(401).json({ message: 'Authentication required.' });
    req.admin = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: process.env.JWT_ISSUER || 'vande-academy-api',
      audience: process.env.JWT_AUDIENCE || 'vande-academy-admin',
    });
    res.setHeader('Cache-Control', 'no-store');
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session.' });
  }
}

export function requireCsrf(req, res, next) {
  const cookieToken = readCookie(req, 'vande_csrf');
  const headerToken = req.get('x-csrf-token') || '';
  const cookieBuffer = Buffer.from(cookieToken);
  const headerBuffer = Buffer.from(headerToken);
  if (!cookieToken || !headerToken || cookieBuffer.length !== headerBuffer.length || !timingSafeEqual(cookieBuffer, headerBuffer)) {
    return res.status(403).json({ message: 'CSRF validation failed.' });
  }
  return next();
}
