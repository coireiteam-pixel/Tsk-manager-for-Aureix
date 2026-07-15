import { Plus } from 'lucide-react';
import type { Group, Task, User } from '../../types';

interface AdminGroupsProps {
  groups: Group[];
  tasks: Task[];
  users: User[];
}

function AdminGroups({ groups, tasks, users }: AdminGroupsProps) {
  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin Portal</p>
          <h1>Group workspace</h1>
        </div>
        <button className="primary-btn">
          <Plus size={16} />
          Create group
        </button>
      </div>
      <div className="group-grid">
        {groups.map((group) => {
          const memberNames = group.members.map((memberId) => users.find((user) => user.id === memberId)?.name).filter(Boolean);
          const groupTasks = tasks.filter((task) => task.groupId === group.id);
          return (
            <div key={group.id} className="card group-card">
              <div className="group-top">
                <span className="dot" style={{ backgroundColor: group.color }} />
                <h3>{group.name}</h3>
              </div>
              <p className="muted">{group.description}</p>
              <div className="meta-row">
                <span>{memberNames.length} members</span>
                <span>{groupTasks.length} tasks</span>
              </div>
              <div className="chip-row">
                {memberNames.map((name) => <span key={name} className="pill">{name}</span>)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AdminGroups;
