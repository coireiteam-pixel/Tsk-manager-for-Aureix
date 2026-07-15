import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, adminOnly, AuthRequest } from '../middleware/auth.middleware';
import { ApiError } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

/**
 * GET /api/groups
 * List all groups
 */
router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const groups = await prisma.group.findMany({
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                profilePhoto: true,
              },
            },
          },
        },
        tasks: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ groups });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/groups
 * Create group (admin only)
 */
router.post('/', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const { name, description, color, leadId, memberIds } = req.body;

    const group = await prisma.group.create({
      data: {
        name,
        description,
        color,
        leadId,
        members: {
          create: memberIds?.map((userId: string) => ({ userId })) || [],
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                profilePhoto: true,
              },
            },
          },
        },
        tasks: true,
      },
    });

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to('admin').emit('group:updated', group);
    }

    res.status(201).json({ group });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/groups/:id
 * Update group (admin only)
 */
router.patch('/:id', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const id = String(req.params.id);
    const { name, description, color, leadId, memberIds } = req.body;

    const group = await prisma.group.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(color !== undefined && { color }),
        ...(leadId !== undefined && { leadId }),
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                profilePhoto: true,
              },
            },
          },
        },
        tasks: true,
      },
    });

    // Update members if provided
    if (memberIds !== undefined) {
      await prisma.groupMember.deleteMany({ where: { groupId: id } });
      await prisma.groupMember.createMany({
        data: memberIds.map((userId: string) => ({ groupId: id, userId })),
      });
    }

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to('admin').emit('group:updated', group);
      io.to(`group:${id}`).emit('group:updated', group);
    }

    res.json({ group });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/groups/:id
 * Delete group (admin only)
 */
router.delete('/:id', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const id = String(req.params.id);

    await prisma.group.delete({ where: { id } });

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to('admin').emit('group:deleted', { id });
    }

    res.json({ message: 'Group deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
