import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, adminOnly, inviteEmployeeSchema, updateUserSchema, AuthRequest } from '../middleware/auth.middleware';
import { ApiError } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

/**
 * GET /api/users
 * List all users (admin only)
 */
router.get('/', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        designation: true,
        department: true,
        profilePhoto: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ users });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/users
 * Invite/add employee (admin only)
 */
router.post('/', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const validatedData = inviteEmployeeSchema.parse(req.body);

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      throw new ApiError('User with this email already exists', 409);
    }

    const user = await prisma.user.create({
      data: {
        ...validatedData,
        role: 'EMPLOYEE',
        authProvider: 'invited',
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        designation: true,
        department: true,
        profilePhoto: true,
        isActive: true,
        createdAt: true,
      },
    });

    // Emit socket event for real-time update
    const io = req.app.get('io');
    if (io) {
      io.to('admin').emit('employee:added', user);
    }

    res.status(201).json({ user });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/users/:id
 * Update user (admin only)
 */
router.patch('/:id', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const validatedData = updateUserSchema.parse(req.body);
    const id = String(req.params.id);

    const user = await prisma.user.update({
      where: { id },
      data: validatedData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        designation: true,
        department: true,
        profilePhoto: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to('admin').emit('employee:updated', user);
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/users/:id
 * Remove/deactivate user (admin only)
 */
router.delete('/:id', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const id = String(req.params.id);

    // Soft delete - deactivate user
    const user = await prisma.user.update({
      where: { id },
      data: { isActive: false },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
      },
    });

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to('admin').emit('employee:removed', { id });
    }

    res.json({ message: 'User deactivated successfully', user });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/users/me
 * Get current user profile
 */
router.get('/me', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user?.id },
      include: {
        groups: {
          include: {
            group: true,
          },
        },
      },
    });

    if (!user) {
      throw new ApiError('User not found', 404);
    }

    const { passwordHash, ...safeUser } = user as any;
    res.json({ user: safeUser });
  } catch (error) {
    next(error);
  }
});

export default router;
