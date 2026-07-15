import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { tasksApi, usersApi, groupsApi } from '@/services/api';
import { ClipboardList, Users, FolderOpen, CheckCircle2 } from 'lucide-react';

export const AdminDashboard = () => {
  const { data: tasksData } = useQuery({
    queryKey: ['tasks'],
    queryFn: tasksApi.getAll,
  });

  const { data: usersData } = useQuery({
    queryKey: ['users'],
    queryFn: usersApi.getAll,
  });

  const { data: groupsData } = useQuery({
    queryKey: ['groups'],
    queryFn: groupsApi.getAll,
  });

  const tasks = tasksData?.tasks || [];
  const users = usersData?.users || [];
  const groups = groupsData?.groups || [];

  const stats = [
    {
      title: 'Total Tasks',
      value: tasks.length,
      icon: ClipboardList,
      color: 'text-blue-600',
    },
    {
      title: 'Total Employees',
      value: users.length,
      icon: Users,
      color: 'text-green-600',
    },
    {
      title: 'Total Groups',
      value: groups.length,
      icon: FolderOpen,
      color: 'text-purple-600',
    },
    {
      title: 'Completed Tasks',
      value: tasks.filter((t) => t.status === 'COMPLETED').length,
      icon: CheckCircle2,
      color: 'text-emerald-600',
    },
  ];

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <stat.icon className={`w-12 h-12 ${stat.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {tasks.slice(0, 5).map((task) => (
                <div key={task.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">{task.title}</h3>
                    <p className="text-sm text-gray-600">{task.status}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    task.priority === 'HIGH' ? 'bg-red-100 text-red-800' :
                    task.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {task.priority}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Task Status Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED'].map((status) => {
                const count = tasks.filter((t) => t.status === status).length;
                const percentage = tasks.length > 0 ? (count / tasks.length) * 100 : 0;
                return (
                  <div key={status}>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">{status.replace('_', ' ')}</span>
                      <span className="text-sm text-gray-600">{count}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};