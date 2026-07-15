import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

export const setupSocket = (io: Server) => {
  // Authentication middleware for Socket.io
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');

      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string; role: string };

      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: { id: true, email: true, role: true, isActive: true },
      });

      if (!user || !user.isActive) {
        return next(new Error('Authentication error: User not found or inactive'));
      }

      socket.data.user = user;
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const user = socket.data.user;
    console.log(`User connected: ${user.email} (${user.id})`);

    // Join personal room for notifications
    socket.join(`user:${user.id}`);

    // Join admin room if user is admin
    if (user.role === 'ADMIN') {
      socket.join('admin');
    }

    // Join group rooms based on user's group memberships
    prisma.groupMember.findMany({
      where: { userId: user.id },
      include: { group: true },
    }).then((memberships) => {
      memberships.forEach((membership) => {
        socket.join(`group:${membership.groupId}`);
      });
    });

    // Handle joining specific group rooms
    socket.on('join:group', (groupId: string) => {
      socket.join(`group:${groupId}`);
      console.log(`User ${user.id} joined group ${groupId}`);
    });

    // Handle leaving group rooms
    socket.on('leave:group', (groupId: string) => {
      socket.leave(`group:${groupId}`);
      console.log(`User ${user.id} left group ${groupId}`);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${user.email} (${user.id})`);
    });
  });

  return io;
};