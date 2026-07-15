import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, adminOnly, canAccessTask, AuthRequest } from '../middleware/auth.middleware';
import { ApiError } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

/**
 * GET /api/tasks
 * List tasks (admin sees all, employee sees own assigned tasks)
 */
router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const userRole = req.user?.role;
    const userId = req.user?.id;

    let tasks;
    if (userRole === 'ADMIN') {
      tasks = await prisma.task.findMany({
        include: {
          group: true,
          assignees: {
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
        },
        orderBy: { createdAt: 'desc' },
      });
    } else {
      tasks = await prisma.task.findMany({
        where: {
          OR: [
            { createdBy: userId },
            { assignees: { some: { userId } } },
          ],
        },
        include: {
          group: true,
          assignees: {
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
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    res.json({ tasks });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/tasks
 * Create task (admin only)
 */
router.post('/', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const { title, description, priority, status, completionPercentage, dueDate, groupId, assigneeIds } = req.body;

    const task = await prisma.task.create({
      data: {
        title,
        description,
        priority: priority || 'MEDIUM',
        status: status || 'NOT_STARTED',
        completionPercentage: completionPercentage || 0,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        groupId,
        createdBy: req.user!.id,
        assignees: {
          create: assigneeIds?.map((userId: string) => ({ userId })) || [],
        },
      },
      include: {
        group: true,
        assignees: {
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
      },
    });

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to('admin').emit('task:created', task);
      if (groupId) {
        io.to(`group:${groupId}`).emit('task:created', task);
      }
    }

    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/tasks/:id
 * Update task
 * RBAC: admin can update any task, employee can only update status/completionPercentage of assigned tasks
 */
router.patch('/:id', authenticate, canAccessTask, async (req: AuthRequest, res, next) => {
  try {
    const id = String(req.params.id);
    const { title, description, priority, status, completionPercentage, dueDate, groupId, assigneeIds } = req.body;

    // If employee, only allow updating status and completionPercentage
    if (req.user?.role === 'EMPLOYEE') {
      const allowedFields = ['status', 'completionPercentage'];
      const updateFields = Object.keys({ status, completionPercentage });
      const hasUnauthorized = updateFields.some(field => !allowedFields.includes(field));
      
      if (hasUnauthorized) {
        throw new ApiError('Employees can only update task status and completion percentage', 403);
      }
    }

    // Update task
    const task = await prisma.task.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(priority && { priority }),
        ...(status && { status }),
        ...(completionPercentage !== undefined && { completionPercentage }),
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
        ...(groupId !== undefined && { groupId }),
      },
      include: {
        group: true,
        assignees: {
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
      },
    });

    // Update assignees if provided
    if (assigneeIds !== undefined) {
      await prisma.taskAssignee.deleteMany({ where: { taskId: id } });
      await prisma.taskAssignee.createMany({
        data: assigneeIds.map((userId: string) => ({ taskId: id, userId })),
      });
    }

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to('admin').emit('task:updated', task);
      if (task.groupId) {
        io.to(`group:${task.groupId}`).emit('task:updated', task);
      }
    }

    res.json({ task });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/tasks/:id
 * Delete task (admin only)
 */
router.delete('/:id', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const id = String(req.params.id);

    // Get task before deletion for socket event
    const task = await prisma.task.findUnique({
      where: { id },
      include: { group: true },
    });

    await prisma.task.delete({ where: { id } });

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to('admin').emit('task:deleted', { id });
      if (task?.groupId) {
        io.to(`group:${task.groupId}`).emit('task:deleted', { id });
      }
    }

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
