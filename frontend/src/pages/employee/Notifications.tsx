import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bell, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

export const EmployeeNotifications = () => {
  // Mock notifications - in real app, fetch from API
  const notifications = [
    {
      id: '1',
      message: 'Task assigned: API rate limits',
      type: 'task_assigned',
      isRead: false,
      createdAt: '2026-07-13',
    },
    {
      id: '2',
      message: 'Deadline reminder for API rate limits',
      type: 'deadline_near',
      isRead: false,
      createdAt: '2026-07-12',
    },
    {
      id: '3',
      message: 'Task completed: Audit log export',
      type: 'task_updated',
      isRead: true,
      createdAt: '2026-07-10',
    },
  ];

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'task_assigned':
        return <Bell className="w-5 h-5 text-blue-600" />;
      case 'deadline_near':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'task_updated':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'group_updated':
        return <AlertCircle className="w-5 h-5 text-purple-600" />;
      default:
        return <Bell className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Notifications</h1>

      <div className="space-y-4">
        {notifications.map((notification) => (
          <Card key={notification.id} className={!notification.isRead ? 'border-blue-200 bg-blue-50' : ''}>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="mt-1">
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-900">{notification.message}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(notification.createdAt).toLocaleDateString()}
                  </p>
                </div>
                {!notification.isRead && (
                  <span className="inline-block w-2 h-2 bg-blue-600 rounded-full"></span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        {notifications.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No notifications yet</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};