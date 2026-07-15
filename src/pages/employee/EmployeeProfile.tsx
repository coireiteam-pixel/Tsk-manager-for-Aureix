import type { User } from '../../types';

interface EmployeeProfileProps {
  currentUser: User;
}

function EmployeeProfile({ currentUser }: EmployeeProfileProps) {
  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Employee Portal</p>
          <h1>Profile</h1>
        </div>
      </div>

      <div className="card profile-card">
        <div className="profile-avatar">{currentUser.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</div>
        <div>
          <h3>{currentUser.name}</h3>
          <p className="muted">{currentUser.designation}</p>
          <p>{currentUser.email}</p>
          <p>{currentUser.phone}</p>
          <p>{currentUser.department}</p>
        </div>
      </div>
    </div>
  );
}

export default EmployeeProfile;
