import { useMemo, useState } from 'react';
import { CheckCircle2, Filter, Plus, Sparkles } from 'lucide-react';
import type { Group, Task, User } from '../../types';

interface AdminTasksProps {
  tasks: Task[];
  users: User[];
  groups: Group[];
}

function AdminTasks({ tasks, users, groups }: AdminTasksProps) {
  const [filter, setFilter] = useState('All');
  const visibleTasks = useMemo(() => {
    if (filter === 'All') return tasks;
    return tasks.filter((task) => task.priority === filter || task.status === filter);
  }, [filter]);

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin Portal</p>
          <h1>Task management</h1>
        </div>
        <button className="primary-btn">
          <Plus size={16} />
          Create task
        </button>
      </div>

      <div className="toolbar">
        <div className="filter-row">
          <Filter size={16} />
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="All">All tasks</option>
            <option value="High">High priority</option>
            <option value="Medium">Medium priority</option>
            <option value="Low">Low priority</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Assignee</th>
                <th>Priority</th>
                <th>Status</th>
                <th>%</th>
              </tr>
            </thead>
            <tbody>
              {visibleTasks.map((task) => {
                const assignee = users.find((user) => user.id === task.assignedTo[0]);
                const group = groups.find((item) => item.id === task.groupId);
                return (
                  <tr key={task.id}>
                    <td>
                      <strong>{task.title}</strong>
                      <div className="muted">{group?.name}</div>
                    </td>
                    <td>{assignee?.name ?? 'Unassigned'}</td>
                    <td><span className={`badge ${task.priority.toLowerCase()}`}>{task.priority}</span></td>
                    <td><span className={`badge ${task.status.toLowerCase().replace(/\s+/g, '-')}`}>{task.status}</span></td>
                    <td>
                      <div className="progress-stack">
                        <div className="progress-bar">
                          <div style={{ width: `${task.completionPercentage}%` }} />
                        </div>
                        <span>{task.completionPercentage}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card board-preview">
        <div className="board-header">
          <h3>Kanban preview</h3>
          <span className="pill"><Sparkles size={14} /> Drag and drop ready</span>
        </div>
        <div className="kanban-columns">
          {['Not Started', 'In Progress', 'Completed', 'Blocked'].map((stage) => (
            <div key={stage} className="kanban-column">
              <h4>{stage}</h4>
              {tasks.filter((task) => task.status === stage).map((task) => (
                <div key={task.id} className="task-card">
                  <div className="task-title-row">
                    <strong>{task.title}</strong>
                    <CheckCircle2 size={16} />
                  </div>
                  <div className="muted">{task.priority} priority</div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default AdminTasks;
