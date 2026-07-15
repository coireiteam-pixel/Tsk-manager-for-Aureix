import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import type { Group, User } from '../../types';

interface AdminEmployeesProps {
  users: User[];
  groups: Group[];
}

function AdminEmployees({ users, groups }: AdminEmployeesProps) {
  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin Portal</p>
          <h1>Employee management</h1>
        </div>
        <button className="primary-btn">
          <Plus size={16} />
          Add employee
        </button>
      </div>
      <div className="toolbar">
        <div className="filter-row">
          <Search size={16} />
          <input placeholder="Search employees" />
        </div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Designation</th>
                <th>Department</th>
                <th>Group</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const group = groups.find((item) => item.id === user.groupId);
                const status = user.status ?? 'Active';
                return (
                  <tr key={user.id}>
                    <td>
                      <strong>{user.name}</strong>
                      <div className="muted">{user.email}</div>
                    </td>
                    <td>{user.designation}</td>
                    <td>{user.department}</td>
                    <td>{group?.name ?? 'Unassigned'}</td>
                    <td><span className={`badge ${status.toLowerCase()}`}>{status}</span></td>
                    <td>
                      <div className="action-row">
                        <button className="icon-btn small" aria-label="Edit employee"><Edit3 size={16} /></button>
                        <button className="icon-btn small" aria-label="Delete employee"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminEmployees;
