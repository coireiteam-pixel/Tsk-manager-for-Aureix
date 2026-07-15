import { CalendarDays, CheckCircle2, ClipboardList, Clock3 } from 'lucide-react';
import type { Group, Task, User, NotificationItem } from '../../types';

interface EmployeeDashboardProps {
  currentUser: User;
  tasks: Task[];
  groups: Group[];
  notifications: NotificationItem[];
}

function EmployeeDashboard({ currentUser, tasks, groups, notifications }: EmployeeDashboardProps) {
  const myTasks = tasks.filter((task) => task.assignedTo.includes(currentUser.id));
  const completed = myTasks.filter((task) => task.status === 'Completed').length;
  const inProgress = myTasks.filter((task) => task.status === 'In Progress').length;
  const overdue = myTasks.filter((task) => task.status !== 'Completed' && new Date(task.dueDate) < new Date()).length;
  const upcoming = [...myTasks].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).slice(0, 3);
  const memberGroups = groups.filter((group) => group.members.includes(currentUser.id));

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Employee Portal</p>
          <h1>Welcome, {currentUser.name}</h1>
        </div>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-icon"><ClipboardList size={20} /></div>
          <div><div className="stat-value">{myTasks.length}</div><div className="stat-label">My tasks</div></div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon"><CheckCircle2 size={20} /></div>
          <div><div className="stat-value">{completed}</div><div className="stat-label">Completed</div></div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon"><Clock3 size={20} /></div>
          <div><div className="stat-value">{inProgress}</div><div className="stat-label">In progress</div></div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon"><CalendarDays size={20} /></div>
          <div><div className="stat-value">{overdue}</div><div className="stat-label">Overdue</div></div>
        </div>
      </div>

      <div className="chart-grid">
        <div className="card">
          <h3>Upcoming deadlines</h3>
          <ul className="stack-list">
            {upcoming.map((task) => (
              <li key={task.id}>
                <strong>{task.title}</strong>
                <span>{task.dueDate}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3>Your groups</h3>
          <div className="chip-row">
            {memberGroups.map((group) => <span key={group.id} className="pill">{group.name}</span>)}
          </div>
        </div>
        <div className="card">
          <h3>Unread activity</h3>
          <ul className="stack-list">
            {notifications.filter((item) => !item.isRead).slice(0, 3).map((item) => (
              <li key={item.id}><span>{item.message}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default EmployeeDashboard;
