import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'ADMIN' | 'EMPLOYEE';
  };
}

// Validation schemas
export const inviteEmployeeSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
  designation: z.string().optional(),
  department: z.string().optional(),
});

export const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  designation: z.string().optional(),
  department: z.string().optional(),
  role: z.enum(['ADMIN', 'EMPLOYEE']).optional(),
  isActive: z.boolean().optional(),
});

export const createTaskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  priority: z.enum(['HIGH', 'MEDIUM', 'LOW']).optional(),
  status: z.enum(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED']).optional(),
  completionPercentage: z.number().min(0).max(100).optional(),
  dueDate: z.string().datetime().optional(),
  groupId: z.string().uuid().optional(),
  assigneeIds: z.array(z.string().uuid()).optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
  priority: z.enum(['HIGH', 'MEDIUM', 'LOW']).optional(),
  status: z.enum(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED']).optional(),
  completionPercentage: z.number().min(0).max(100).optional(),
  dueDate: z.string().datetime().optional(),
  groupId: z.string().uuid().optional(),
  assigneeIds: z.array(z.string().uuid()).optional(),
});

export const createGroupSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  color: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
  leadId: z.string().uuid().optional(),
  memberIds: z.array(z.string().uuid()).optional(),
});

export const updateGroupSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().optional(),
  color: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
  leadId: z.string().uuid().optional(),
  memberIds: z.array(z.string().uuid()).optional(),
});

// Authenticate JWT token
export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies?.accessToken || req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string; role: string };

    if (decoded.id === 'demo-admin' || decoded.id === 'demo-employee') {
      req.user = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role as 'ADMIN' | 'EMPLOYEE',
      };
      return next();
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, email: true, role: true, isActive: true },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'User not found or inactive' });
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role as 'ADMIN' | 'EMPLOYEE',
    };

    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

// RBAC - Role Based Access Control
export const authorize = (...allowedRoles: Array<'ADMIN' | 'EMPLOYEE'>) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden - insufficient permissions' });
    }

    next();
  };
};

// Admin only
export const adminOnly = authorize('ADMIN');

// Check if user can access task (admin or assigned to task)
export const canAccessTask = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (req.user?.role === 'ADMIN') {
      return next();
    }

    const taskId = String(req.params.id);
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: { assignees: true },
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const isAssigned = task.assignees.some((a: { userId: string }) => a.userId === req.user?.id);
    const isCreator = task.createdBy === req.user?.id;

    if (!isAssigned && !isCreator) {
      return res.status(403).json({ message: 'Forbidden - not assigned to this task' });
    }

    next();
  } catch (error) {
    return res.status(500).json({ message: 'Error checking task access' });
  }
};
