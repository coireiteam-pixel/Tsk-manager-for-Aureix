export interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'EMPLOYEE';
  designation?: string;
  department?: string;
  profilePhoto?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  color?: string;
  leadId?: string;
  members: GroupMember[];
  tasks: Task[];
  createdAt: string;
}

export interface GroupMember {
  id: string;
  userId: string;
  groupId: string;
  user: User;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'BLOCKED';
  completionPercentage: number;
  dueDate?: string;
  completedAt?: string;
  groupId?: string;
  group?: Group;
  assignees: TaskAssignee[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskAssignee {
  id: string;
  taskId: string;
  userId: string;
  user: User;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: 'task_assigned' | 'deadline_near' | 'task_updated' | 'group_updated';
  isRead: boolean;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface ApiError {
  message: string;
  statusCode?: number;
}