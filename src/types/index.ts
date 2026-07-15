export type Role = 'admin' | 'employee';

export type TaskStatus = 'Not Started' | 'In Progress' | 'Completed' | 'Blocked';
export type TaskPriority = 'High' | 'Medium' | 'Low';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: Role;
  phone?: string;
  designation?: string;
  department?: string;
  groupId?: string;
  status?: 'Active' | 'Inactive';
  joinedDate?: string;
  profilePhoto?: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: string[];
  assignedBy: string;
  groupId: string;
  priority: TaskPriority;
  status: TaskStatus;
  completionPercentage: number;
  startDate: string;
  dueDate: string;
  completedDate?: string;
  tags: string[];
  comments: string[];
}

export interface Group {
  id: string;
  name: string;
  description: string;
  members: string[];
  groupLead: string;
  color: string;
  tasks: string[];
}

export interface NotificationItem {
  id: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}
