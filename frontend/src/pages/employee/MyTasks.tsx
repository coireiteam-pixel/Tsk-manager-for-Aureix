import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { tasksApi } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { CheckCircle2, Clock, AlertCircle } from 'lucide-react';

export const EmployeeTasks = () => {
  const { user } = useAuth();
  const { data: tasksData } = useQuery({
    queryKey: ['tasks'],
    queryFn: tasksApi.getAll,
  });

  const tasks = tasksData?.tasks || [];
  const myTasks = tasks.filter(t => t.assignees.some(a => a.userId === user?.id));

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'IN_PROGRESS':
        return <Clock className="w-5 h-5 text-blue-600" />;
      case 'BLOCKED':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">My Tasks</h1>

      <div className="space-y-4">
        {myTasks.map((task) => (
          <Card key={task.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {getStatusIcon(task.status)}
                    <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">{task.description || 'No description'}</p>
                  <div className="flex items-center gap-4">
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
                <div className="ml-4 text-right">
                  <div className="w-32 bg-gray-200 rounded-full h-2 mb-1">
                    <div
                      className="bg-primary h-2 rounded-full"
                      style={{ width: `${task.completionPercentage}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-600">{task.completionPercentage}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {myTasks.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-gray-500">No tasks assigned to you yet</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};