import { io, Socket } from 'socket.io-client';
import { QueryClient } from '@tanstack/react-query';
import type { Task, Group, User } from '@/types';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

let socket: Socket | null = null;

export const connectSocket = (token: string): Socket => {
  if (socket?.connected) {
    return socket;
  }

  socket = io(SOCKET_URL, {
    auth: {
      token,
    },
    transports: ['websocket', 'polling'],
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket?.id);
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected');
  });

  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error);
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;

// Real-time event handlers
export const setupSocketListeners = (
  queryClient: QueryClient,
  userId: string,
  userRole: 'ADMIN' | 'EMPLOYEE'
) => {
  if (!socket) return;

  // Task events
  socket.on('task:created', (task: Task) => {
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
  });

  socket.on('task:updated', (task: Task) => {
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
    queryClient.invalidateQueries({ queryKey: ['tasks', task.id] });
  });

  socket.on('task:deleted', (data: { id: string }) => {
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
    queryClient.setQueryData(['tasks', data.id], undefined);
  });

  socket.on('task:statusChanged', (task: Task) => {
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
  });

  // Employee events (admin only)
  if (userRole === 'ADMIN') {
    socket.on('employee:added', (user: User) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    });

    socket.on('employee:updated', (user: User) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['users', user.id] });
    });

    socket.on('employee:removed', (data: { id: string }) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.setQueryData(['users', data.id], undefined);
    });
  }

  // Group events
  socket.on('group:updated', (group: Group) => {
    queryClient.invalidateQueries({ queryKey: ['groups'] });
    queryClient.invalidateQueries({ queryKey: ['groups', group.id] });
  });

  socket.on('group:deleted', (data: { id: string }) => {
    queryClient.invalidateQueries({ queryKey: ['groups'] });
    queryClient.setQueryData(['groups', data.id], undefined);
  });
};

export const joinGroupRoom = (groupId: string) => {
  if (socket) {
    socket.emit('join:group', groupId);
  }
};

export const leaveGroupRoom = (groupId: string) => {
  if (socket) {
    socket.emit('leave:group', groupId);
  }
};