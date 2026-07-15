import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { tasksApi } from '@/services/api';
import { ClipboardList, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export const EmployeeDashboard = () => {
  const { user } = useAuth();
  const { data: tasksData } = useQuery({
    queryKey: ['tasks'],
    queryFn: tasksApi.getAll,
  });

  const tasks = tasksData?.tasks || [];
  const myTasks = tasks.filter(t => t.assignees.some(a => a.userId === user?.id));

  const stats = [
    {
      title: 'My Tasks',
      value: myTasks.length,
      icon: ClipboardList,
      color: 'text-blue-600',
    },
    {
      title: 'In Progress',
      value: myTasks.filter(t => t.status === 'IN_PROGRESS').length,
      icon: Clock,
      color: 'text-yellow-600',
    },
    {
      title: 'Completed',
      value: myTasks.filter(t => t.status === 'COMPLETED').length,
      icon: CheckCircle2,
      color: 'text-green-600',
    },
    {
      title: 'Blocked',
      value: myTasks.filter(t => t.status === 'BLOCKED').length,
      icon: AlertCircle,
      color: 'text-red-600',
    },
  ];

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">My Dashboard</h1>
      <p className="text-gray-600 mb-8">Welcome back, {user?.name}!</p>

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

      <Card>
        <CardHeader>
          <CardTitle>My Recent Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {myTasks.slice(0, 5).map((task) => (
              <div key={task.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{task.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{task.description?.substring(0, 100)}...</p>
                  <div className="flex items-center gap-4 mt-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      task.priority === 'HIGH' ? 'bg-red-100 text-red-800' :
                      task.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {task.priority}
                    </span>
                    <span className="text-xs text-gray-600">
                      {task.dueDate ? `Due: ${new Date(task.dueDate).toLocaleDateString()}` : 'No due date'}
                    </span>
                  </div>
                </div>
                <div className="ml-4">
                  <div className="w-24 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full"
                      style={{ width: `${task.completionPercentage}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-600 text-center mt-1">{task.completionPercentage}%</p>
                </div>
              </div>
            ))}
            {myTasks.length === 0 && (
              <p className="text-center text-gray-500 py-8">No tasks assigned yet</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};