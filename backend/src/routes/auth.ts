import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { PrismaClient, Role, User } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';
import { ApiError } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const JWT_ACCESS_EXPIRY = (process.env.JWT_ACCESS_EXPIRY || '15m') as SignOptions['expiresIn'];
const JWT_REFRESH_EXPIRY = (process.env.JWT_REFRESH_EXPIRY || '7d') as SignOptions['expiresIn'];
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID;

const googleJwks = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));

const demoUsers = [
  {
    id: 'demo-admin',
    name: 'Alicia Reed',
    email: 'admin@taskie.com',
    password: 'password123',
    role: 'ADMIN' as Role,
  },
  {
    id: 'demo-employee',
    name: 'Marcus Lee',
    email: 'marcus@taskie.com',
    password: 'password123',
    role: 'EMPLOYEE' as Role,
  },
];

function toRole(value: unknown): Role {
  return value === 'ADMIN' || value === 'admin' ? 'ADMIN' : 'EMPLOYEE';
}

function publicUser(user: User) {
  const { passwordHash: _passwordHash, ...safeUser } = user;
  return {
    ...safeUser,
    role: user.role.toLowerCase(),
    status: user.isActive ? 'Active' : 'Inactive',
    joinedDate: user.createdAt.toISOString().slice(0, 10),
    phone: '',
    groupId: '',
  };
}

function publicDemoUser(user: (typeof demoUsers)[number]) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role.toLowerCase(),
    status: 'Active',
    joinedDate: new Date().toISOString().slice(0, 10),
    phone: '',
    groupId: '',
    designation: user.role === 'ADMIN' ? 'Product Lead' : 'Frontend Developer',
    department: 'Engineering',
    profilePhoto: undefined,
  };
}

function issueTokens(user: User) {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_ACCESS_EXPIRY }
  );

  const refreshToken = jwt.sign(
    { id: user.id, type: 'refresh' },
    JWT_SECRET,
    { expiresIn: JWT_REFRESH_EXPIRY }
  );

  return { accessToken, refreshToken };
}

function issueDemoTokens(user: (typeof demoUsers)[number]) {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_ACCESS_EXPIRY }
  );

  const refreshToken = jwt.sign(
    { id: user.id, type: 'refresh' },
    JWT_SECRET,
    { expiresIn: JWT_REFRESH_EXPIRY }
  );

  return { accessToken, refreshToken };
}

function sendAuthResponse(res: any, user: User) {
  const { accessToken, refreshToken } = issueTokens(user);

  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 15 * 60 * 1000,
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.json({
    token: accessToken,
    accessToken,
    refreshToken,
    user: publicUser(user),
  });
}

function sendDemoAuthResponse(res: any, user: (typeof demoUsers)[number]) {
  const { accessToken, refreshToken } = issueDemoTokens(user);

  res.json({
    token: accessToken,
    accessToken,
    refreshToken,
    user: publicDemoUser(user),
    mode: 'demo',
  });
}

/**
 * POST /api/auth/register
 * Create a new Taskie account in Postgres.
 */
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      throw new ApiError('Name, email, and password are required', 400);
    }

    if (String(password).length < 8) {
      throw new ApiError('Password must be at least 8 characters', 400);
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: String(email).toLowerCase() },
    });

    if (existingUser) {
      throw new ApiError('An account with this email already exists', 409);
    }

    const passwordHash = await bcrypt.hash(String(password), 12);
    const user = await prisma.user.create({
      data: {
        name: String(name),
        email: String(email).toLowerCase(),
        passwordHash,
        authProvider: 'password',
        role: toRole(role),
      },
    });

    sendAuthResponse(res, user);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/auth/login
 * Login with Taskie email/password.
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new ApiError('Email and password are required', 400);
    }

    const user = await prisma.user.findUnique({
      where: { email: String(email).toLowerCase() },
    });

    if (!user || !user.passwordHash) {
      throw new ApiError('Invalid credentials', 401);
    }

    const passwordMatches = await bcrypt.compare(String(password), user.passwordHash);
    if (!passwordMatches) {
      throw new ApiError('Invalid credentials', 401);
    }

    if (!user.isActive) {
      throw new ApiError('Your account has been deactivated', 403);
    }

    sendAuthResponse(res, user);
  } catch (error) {
    const { email, password } = req.body;
    const demoUser = demoUsers.find((user) => user.email === String(email).toLowerCase() && user.password === String(password));

    if (demoUser) {
      return sendDemoAuthResponse(res, demoUser);
    }

    next(error);
  }
});

/**
 * POST /api/auth/callback
 * Login/register with Google ID token.
 */
router.post('/callback', async (req, res, next) => {
  try {
    const { token, provider, role } = req.body;

    if (provider !== 'google') {
      throw new ApiError('Only Google login is supported on this endpoint', 400);
    }

    if (!GOOGLE_CLIENT_ID) {
      throw new ApiError('Google login is not configured on the backend', 500);
    }

    if (!token) {
      throw new ApiError('No Google token provided', 400);
    }

    const { payload } = await jwtVerify(String(token), googleJwks, {
      audience: GOOGLE_CLIENT_ID,
      issuer: ['https://accounts.google.com', 'accounts.google.com'],
    });

    const oauthSub = String(payload.sub || '');
    const email = String(payload.email || '').toLowerCase();
    const name = String(payload.name || email.split('@')[0] || 'Taskie User');
    const profilePhoto = typeof payload.picture === 'string' ? payload.picture : undefined;

    if (!oauthSub || !email) {
      throw new ApiError('Invalid Google token payload', 400);
    }

    let user = await prisma.user.findFirst({
      where: {
        OR: [{ oauthSub }, { email }],
      },
    });

    if (user) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          oauthSub,
          authProvider: user.passwordHash ? 'password_google' : 'google',
          profilePhoto: user.profilePhoto || profilePhoto,
        },
      });
    } else {
      user = await prisma.user.create({
        data: {
          name,
          email,
          oauthSub,
          authProvider: 'google',
          profilePhoto,
          role: toRole(role),
        },
      });
    }

    if (!user.isActive) {
      throw new ApiError('Your account has been deactivated', 403);
    }

    sendAuthResponse(res, user);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/auth/refresh
 */
router.post('/refresh', async (req, res, next) => {
  try {
    const refreshToken = (req as any).cookies?.refreshToken || req.body.refreshToken;

    if (!refreshToken) {
      throw new ApiError('No refresh token provided', 401);
    }

    const decoded = jwt.verify(refreshToken, JWT_SECRET) as any;

    if (decoded.type !== 'refresh') {
      throw new ApiError('Invalid token type', 403);
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
    });

    if (!user || !user.isActive) {
      throw new ApiError('User not found or inactive', 401);
    }

    const { accessToken } = issueTokens(user);
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000,
    });

    res.json({ accessToken });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/auth/logout
 */
router.post('/logout', (req, res) => {
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
  res.json({ message: 'Logged out successfully' });
});

/**
 * GET /api/auth/me
 */
router.get('/me', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const demoUser = demoUsers.find((user) => user.id === req.user?.id);
    if (demoUser) {
      return res.json({ user: publicDemoUser(demoUser) });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user?.id },
    });

    if (!user) {
      throw new ApiError('User not found', 404);
    }

    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

export default router;
