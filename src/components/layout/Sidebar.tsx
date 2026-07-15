import { Bell, Briefcase, LayoutDashboard, LogOut, Users, Settings, ClipboardList, FolderKanban } from 'lucide-react';
import { NavLink } from 'react-router-dom';

interface SidebarProps {
  role: 'admin' | 'employee';
  onLogout: () => void;
}

const adminLinks = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/tasks', label: 'Tasks', icon: ClipboardList },
  { to: '/admin/groups', label: 'Groups', icon: FolderKanban },
  { to: '/admin/employees', label: 'Employees', icon: Users },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const employeeLinks = [
  { to: '/employee', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/employee/tasks', label: 'My Tasks', icon: ClipboardList },
  { to: '/employee/groups', label: 'My Group', icon: FolderKanban },
  { to: '/employee/notifications', label: 'Notifications', icon: Bell },
  { to: '/employee/profile', label: 'Profile', icon: Users },
];

export function Sidebar({ role, onLogout }: SidebarProps) {
  const links = role === 'admin' ? adminLinks : employeeLinks;
  return (
    <aside className="sidebar">
      <div className="brand">
        <Briefcase size={24} />
        <span>Task Manager</span>
      </div>
      <nav>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <button className="logout-btn" onClick={onLogout}>
        <LogOut size={18} />
        <span>Logout</span>
      </button>
    </aside>
  );
}
