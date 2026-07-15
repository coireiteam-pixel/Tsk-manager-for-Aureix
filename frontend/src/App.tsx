import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/contexts/AuthContext';
import { SocketProvider } from '@/contexts/SocketContext';
import { Login } from '@/pages/Login';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { EmployeeLayout } from '@/components/layout/EmployeeLayout';
import { AdminDashboard } from '@/pages/admin/Dashboard';
import { AdminEmployees } from '@/pages/admin/Employees';
import { AdminTasks } from '@/pages/admin/Tasks';
import { AdminGroups } from '@/pages/admin/Groups';
import { AdminReports } from '@/pages/admin/Reports';
import { AdminSettings } from '@/pages/admin/Settings';
import { EmployeeDashboard } from '@/pages/employee/Dashboard';
import { EmployeeTasks } from '@/pages/employee/MyTasks';
import { EmployeeGroup } from '@/pages/employee/MyGroup';
import { EmployeeProfile } from '@/pages/employee/Profile';
import { EmployeeNotifications } from '@/pages/employee/Notifications';
import { ProtectedRoute } from '@/components/ProtectedRoute';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <SocketProvider>
            <Routes>
              <Route path="/login" element={<Login />} />
              
              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="employees" element={<AdminEmployees />} />
                <Route path="tasks" element={<AdminTasks />} />
                <Route path="groups" element={<AdminGroups />} />
                <Route path="reports" element={<AdminReports />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>

              {/* Employee Routes */}
              <Route
                path="/employee"
                element={
                  <ProtectedRoute allowedRoles={['EMPLOYEE']}>
                    <EmployeeLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/employee/dashboard" replace />} />
                <Route path="dashboard" element={<EmployeeDashboard />} />
                <Route path="tasks" element={<EmployeeTasks />} />
                <Route path="group" element={<EmployeeGroup />} />
                <Route path="profile" element={<EmployeeProfile />} />
                <Route path="notifications" element={<EmployeeNotifications />} />
              </Route>

              {/* Default redirect */}
              <Route path="/" element={<Navigate to="/login" replace />} />
            </Routes>
            <Toaster />
          </SocketProvider>
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
}

export default App;