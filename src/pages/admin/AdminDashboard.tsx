import { Activity, CheckCircle2, ClipboardList, FolderKanban, Users } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, LineChart, Line } from 'recharts';
import type { Group, Task, User } from '../../types';

interface AdminDashboardProps {
  tasks: Task[];
  users: User[];
  groups: Group[];
}

function AdminDashboard({ tasks, users, groups }: AdminDashboardProps) {
  const statusData = [
    { name: 'Completed', value: tasks.filter((task) => task.status === 'Completed').length },
    { name: 'In Progress', value: tasks.filter((task) => task.status === 'In Progress').length },
    { name: 'Not Started', value: tasks.filter((task) => task.status === 'Not Started').length },
    { name: 'Blocked', value: tasks.filter((task) => task.status === 'Blocked').length },
  ];

  const priorityData = [
    { name: 'High', value: tasks.filter((task) => task.priority === 'High').length },
    { name: 'Medium', value: tasks.filter((task) => task.priority === 'Medium').length },
    { name: 'Low', value: tasks.filter((task) => task.priority === 'Low').length },
  ];

  const trendData = [
    { month: 'Apr', value: Math.max(0, tasks.length - 2) },
    { month: 'May', value: Math.max(0, tasks.length - 1) },
    { month: 'Jun', value: Math.max(0, tasks.length) },
    { month: 'Jul', value: tasks.length },
  ];

  const cards = [
    { label: 'Total Employees', value: users.length, icon: Users },
    { label: 'Total Tasks', value: tasks.length, icon: ClipboardList },
    { label: 'Completed', value: tasks.filter((task) => task.status === 'Completed').length, icon: CheckCircle2 },
    { label: 'Groups', value: groups.length, icon: FolderKanban },
  ];
  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin Portal</p>
          <h1>Team overview</h1>
        </div>
      </div>
      <div className="stats-grid">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card stat-card">
            <div className="stat-icon">
              <Icon size={20} />
            </div>
            <div>
              <div className="stat-value">{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="chart-grid">
        <div className="card">
          <h3>Task status</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80}>
                <Cell fill="#10b981" />
                <Cell fill="#3b82f6" />
                <Cell fill="#f59e0b" />
                <Cell fill="#ef4444" />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3>Priority mix</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={priorityData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3>Completion trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trendData}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3>Recent activity</h3>
        <div className="activity-list">
          <div className="activity-item">
            <Activity size={16} />
            <span>New task created for API rate limits.</span>
          </div>
          <div className="activity-item">
            <Activity size={16} />
            <span>Marcus updated dashboard redesign to 25%.</span>
          </div>
          <div className="activity-item">
            <Activity size={16} />
            <span>QA team completed regression review.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
