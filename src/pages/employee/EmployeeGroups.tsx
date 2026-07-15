import type { Group, Task, User } from '../../types';

interface EmployeeGroupsProps {
  currentUser: User;
  groups: Group[];
  tasks: Task[];
}

function EmployeeGroups({ currentUser, groups, tasks }: EmployeeGroupsProps) {
  const memberGroups = groups.filter((group) => group.members.includes(currentUser.id));

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Employee Portal</p>
          <h1>My groups</h1>
        </div>
      </div>

      <div className="group-grid">
        {memberGroups.map((group) => {
          const groupTasks = tasks.filter((task) => task.groupId === group.id);
          return (
            <div key={group.id} className="card group-card">
              <div className="group-top">
                <span className="dot" style={{ backgroundColor: group.color }} />
                <h3>{group.name}</h3>
              </div>
              <p className="muted">{group.description}</p>
              <div className="meta-row">
                <span>{group.members.length} members</span>
                <span>{groupTasks.length} shared tasks</span>
              </div>
              <div className="chip-row">
                {groupTasks.map((task) => <span key={task.id} className="pill">{task.title}</span>)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default EmployeeGroups;
