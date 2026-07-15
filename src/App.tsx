import { useCallback, useEffect, useState } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import './App.css';
import { Navbar } from './components/layout/Navbar';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { Sidebar } from './components/layout/Sidebar';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminEmployees from './pages/admin/AdminEmployees';
import AdminGroups from './pages/admin/AdminGroups';
import AdminSettings from './pages/admin/AdminSettings';
import AdminTasks from './pages/admin/AdminTasks';
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import EmployeeGroups from './pages/employee/EmployeeGroups';
import EmployeeNotifications from './pages/employee/EmployeeNotifications';
import EmployeeProfile from './pages/employee/EmployeeProfile';
import EmployeeTasks from './pages/employee/EmployeeTasks';
import { getGroups, getNotifications, getTasks, getUsers, logout, updateTask } from './services/api';
import type { GoogleUser } from './types/google';
import type { Group, NotificationItem, Role, Task, User } from './types';

const GOOGLE_USER_STORAGE_KEY = 'taskie-google-user';

interface AppShellProps {
  role: Role;
  onLogout: () => void;
  darkMode: boolean;
  onToggleTheme: () => void;
}

function AdminShell({ role, onLogout, darkMode, onToggleTheme }: AppShellProps) {
  return (
    <div className={`app-shell ${darkMode ? 'dark' : ''}`}>
      <Sidebar role={role} onLogout={onLogout} />
      <div className="main-panel">
        <Navbar role={role} onToggleTheme={onToggleTheme} darkMode={darkMode} />
        <main className="content-area">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function EmployeeShell({ role, onLogout, darkMode, onToggleTheme }: AppShellProps) {
  return (
    <div className={`app-shell ${darkMode ? 'dark' : ''}`}>
      <Sidebar role={role} onLogout={onLogout} />
      <div className="main-panel">
        <Navbar role={role} onToggleTheme={onToggleTheme} darkMode={darkMode} />
        <main className="content-area">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function readStoredGoogleUser() {
  const raw = localStorage.getItem(GOOGLE_USER_STORAGE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as GoogleUser;
  } catch {
    localStorage.removeItem(GOOGLE_USER_STORAGE_KEY);
    return null;
  }
}

function googleUserToTaskieUser(user: GoogleUser): User {
  return {
    id: user.sub,
    name: user.name || user.email,
    email: user.email,
    role: 'admin',
    profilePhoto: user.picture,
    status: 'Active',
    joinedDate: new Date().toISOString().slice(0, 10),
  };
}

function App() {
  const [role, setRole] = useState<Role | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [, setGoogleUser] = useState<GoogleUser | null>(() => readStoredGoogleUser());
  const [darkMode, setDarkMode] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const loadSessionData = useCallback(async (user: User) => {
    setCurrentUser(user);
    setRole(user.role);
    setTasks(await getTasks());
    setGroups(await getGroups());
    setNotifications(await getNotifications());
    setUsers(await getUsers());
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      const storedGoogleUser = readStoredGoogleUser();
      if (storedGoogleUser) {
        setGoogleUser(storedGoogleUser);
        await loadSessionData(googleUserToTaskieUser(storedGoogleUser));
      }
    };

    void bootstrap();
  }, [loadSessionData]);

  const handleGoogleSignIn = useCallback(async (user: GoogleUser) => {
    localStorage.setItem(GOOGLE_USER_STORAGE_KEY, JSON.stringify(user));
    setGoogleUser(user);
    await loadSessionData(googleUserToTaskieUser(user));
  }, [loadSessionData]);

  const handleLogout = async () => {
    await logout();
    localStorage.removeItem(GOOGLE_USER_STORAGE_KEY);
    window.google?.accounts.id.disableAutoSelect();
    setGoogleUser(null);
    setCurrentUser(null);
    setRole(null);
  };

  const resolvedRole = role ?? currentUser?.role ?? null;

  return (
    <Routes>
      <Route
        path="/login"
        element={resolvedRole ? <Navigate to={resolvedRole === 'admin' ? '/admin' : '/employee'} replace /> : <LoginPage onGoogleSignIn={handleGoogleSignIn} />}
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="admin" role={resolvedRole}>
            <AdminShell role="admin" onLogout={handleLogout} darkMode={darkMode} onToggleTheme={() => setDarkMode((value) => !value)} />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard tasks={tasks} users={users} groups={groups} />} />
        <Route path="tasks" element={<AdminTasks tasks={tasks} users={users} groups={groups} />} />
        <Route path="groups" element={<AdminGroups groups={groups} tasks={tasks} users={users} />} />
        <Route path="employees" element={<AdminEmployees users={users} groups={groups} />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      <Route
        path="/employee"
        element={
          <ProtectedRoute allowedRole="employee" role={resolvedRole}>
            <EmployeeShell role="employee" onLogout={handleLogout} darkMode={darkMode} onToggleTheme={() => setDarkMode((value) => !value)} />
          </ProtectedRoute>
        }
      >
        <Route index element={<EmployeeDashboard currentUser={currentUser!} tasks={tasks} groups={groups} notifications={notifications} />} />
        <Route path="tasks" element={<EmployeeTasks currentUser={currentUser!} tasks={tasks} setTasks={setTasks} onTaskUpdate={async (taskId, updates) => { const updatedTask = await updateTask(taskId, updates); setTasks((current) => current.map((task) => (task.id === taskId ? updatedTask : task))); }} />} />
        <Route path="groups" element={<EmployeeGroups currentUser={currentUser!} groups={groups} tasks={tasks} />} />
        <Route path="notifications" element={<EmployeeNotifications currentUser={currentUser!} notifications={notifications} />} />
        <Route path="profile" element={<EmployeeProfile currentUser={currentUser!} />} />
      </Route>

      <Route path="*" element={<Navigate to={resolvedRole ? (resolvedRole === 'admin' ? '/admin' : '/employee') : '/login'} replace />} />
    </Routes>
  );
}

export default App;
