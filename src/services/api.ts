import { groups as mockGroups, notifications as mockNotifications, tasks as mockTasks, users as mockUsers } from '../data/mockData';
import type { Role, Task, User } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

let demoUserId = localStorage.getItem('taskie-demo-user-id');

async function request(path: string, options: RequestInit = {}, requireAuth = true) {
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');

  const token = localStorage.getItem('taskie-token');
  if (requireAuth && token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
}

function withoutPassword(user: (typeof mockUsers)[number]) {
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

function normalizeRole(role: unknown): Role {
  return role === 'ADMIN' || role === 'admin' ? 'admin' : 'employee';
}

function normalizeUser(user: any): User {
  return {
    ...user,
    role: normalizeRole(user.role),
    phone: user.phone ?? '',
    designation: user.designation ?? '',
    department: user.department ?? '',
    groupId: user.groupId ?? '',
    status: user.status ?? (user.isActive === false ? 'Inactive' : 'Active'),
    joinedDate: user.joinedDate ?? user.createdAt?.slice?.(0, 10) ?? '',
  };
}

function storeAuth(data: any) {
  const token = data.token || data.accessToken;
  if (token) {
    localStorage.setItem('taskie-token', token);
  }

  return {
    ...data,
    user: normalizeUser(data.user),
  };
}

export async function login(email: string, password: string) {
  const data = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }, false);

  return storeAuth(data);
}

export async function registerAccount(name: string, email: string, password: string, role: Role) {
  const data = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, role }),
  }, false);

  return storeAuth(data);
}

export async function googleLogin(idToken: string, role: Role) {
  const data = await request('/auth/callback', {
    method: 'POST',
    body: JSON.stringify({ token: idToken, provider: 'google', role }),
  }, false);

  return storeAuth(data);
}

export async function logout() {
  localStorage.removeItem('taskie-token');
  localStorage.removeItem('taskie-demo-user-id');
  await request('/auth/logout', { method: 'POST' }, false).catch(() => undefined);
}

export async function getCurrentUser() {
  try {
    const data = await request('/auth/me');
    return { user: normalizeUser(data.user) };
  } catch {
    const user = mockUsers.find((entry) => entry.id === demoUserId) ?? mockUsers[0];
    return { user: withoutPassword(user) };
  }
}

export async function getTasks() {
  try {
    const data = await request('/tasks');
    return data.tasks;
  } catch {
    return mockTasks;
  }
}

export async function updateTask(taskId: string, updates: Record<string, unknown>) {
  try {
    const data = await request(`/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    return data.task;
  } catch {
    return { ...mockTasks.find((task) => task.id === taskId), ...updates } as Task;
  }
}

export async function getGroups() {
  try {
    const data = await request('/groups');
    return data.groups;
  } catch {
    return mockGroups;
  }
}

export async function getNotifications() {
  try {
    const data = await request('/notifications');
    return data.notifications;
  } catch {
    return mockNotifications;
  }
}

export async function getUsers() {
  try {
    const data = await request('/users');
    return data.users.map(normalizeUser);
  } catch {
    return mockUsers.map(withoutPassword);
  }
}
