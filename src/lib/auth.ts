import { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'supersecret_change_in_production';

export function signToken(payload: object, expiresIn = '7d') {
  return jwt.sign(payload, SECRET, { expiresIn });
}

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, SECRET);
  } catch (error) {
    return null;
  }
}

/**
 * Extract authenticated user ID from a request.
 * Checks cookie first, then Authorization header.
 * Returns null if not authenticated.
 */
export function getAuthUserId(req: NextRequest | Request): string | null {
  let token: string | null = null;

  // Check cookie
  if ('cookies' in req && typeof req.cookies === 'object' && 'get' in req.cookies) {
    const cookieToken = (req as NextRequest).cookies.get('token')?.value;
    if (cookieToken) token = cookieToken;
  }

  // Check Authorization header
  if (!token) {
    const authHeader = req.headers.get('authorization');
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }
  }

  // Check cookie from header string as fallback
  if (!token) {
    const cookieHeader = req.headers.get('cookie');
    if (cookieHeader) {
      const match = cookieHeader.split('; ').find(c => c.startsWith('token='));
      if (match) token = match.split('=')[1];
    }
  }

  if (!token) return null;

  const decoded = verifyToken(token);
  if (!decoded || typeof decoded !== 'object' || !('userId' in decoded)) return null;

  return (decoded as any).userId;
}
