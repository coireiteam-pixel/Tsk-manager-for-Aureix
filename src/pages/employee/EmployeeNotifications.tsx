import type { NotificationItem, User } from '../../types';

interface EmployeeNotificationsProps {
  currentUser: User;
  notifications: NotificationItem[];
}

function EmployeeNotifications({ currentUser, notifications }: EmployeeNotificationsProps) {
  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Employee Portal</p>
          <h1>Notifications</h1>
        </div>
      </div>

      <div className="card">
        <div className="stack-list">
          {notifications.map((item) => (
            <div key={item.id} className={`activity-item ${item.isRead ? '' : 'unread'}`}>
              <strong>{item.message}</strong>
              <span>{item.createdAt} • {currentUser.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default EmployeeNotifications;
