import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { groupsApi, tasksApi } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { Users, ClipboardList } from 'lucide-react';

export const EmployeeGroup = () => {
  const { user } = useAuth();
  const { data: groupsData } = useQuery({
    queryKey: ['groups'],
    queryFn: groupsApi.getAll,
  });

  const { data: tasksData } = useQuery({
    queryKey: ['tasks'],
    queryFn: tasksApi.getAll,
  });

  const groups = groupsData?.groups || [];
  const tasks = tasksData?.tasks || [];

  // Find user's groups
  const myGroups = groups.filter(g => 
    g.members.some(m => m.userId === user?.id)
  );

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">My Groups</h1>

      <div className="space-y-6">
        {myGroups.map((group) => {
          const groupTasks = tasks.filter(t => t.groupId === group.id);
          const myGroupTasks = groupTasks.filter(t => 
            t.assignees.some(a => a.userId === user?.id)
          );

          return (
            <Card key={group.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: group.color || '#3b82f6' }}
                    />
                    <CardTitle>{group.name}</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">{group.description || 'No description'}</p>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-gray-400" />
                    <span className="text-sm text-gray-600">{group.members?.length || 0} members</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-gray-400" />
                    <span className="text-sm text-gray-600">{groupTasks.length} tasks</span>
                  </div>
                </div>

                {myGroupTasks.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-2">My Tasks in this Group</h4>
                    <div className="space-y-2">
                      {myGroupTasks.map((task) => (
                        <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">{task.title}</p>
                            <p className="text-xs text-gray-600">{task.status.replace('_', ' ')}</p>
                          </div>
                          <div className="w-20 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full"
                              style={{ width: `${task.completionPercentage}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}

        {myGroups.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-gray-500">You are not a member of any group yet</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};