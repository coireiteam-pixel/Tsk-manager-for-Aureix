import { useMemo, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { Plus } from 'lucide-react';
import type { Task, User } from '../../types';

interface EmployeeTasksProps {
  currentUser: User;
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => Promise<void>;
}

function EmployeeTasks({ currentUser, tasks, setTasks, onTaskUpdate }: EmployeeTasksProps) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  const visibleTasks = useMemo(() => {
    return tasks.filter((task) => task.assignedTo.includes(currentUser.id) && (statusFilter === 'All' || task.status === statusFilter) && (priorityFilter === 'All' || task.priority === priorityFilter));
  }, [currentUser.id, priorityFilter, statusFilter, tasks]);

  const updateTask = async (taskId: string, updates: Partial<Task>) => {
    await onTaskUpdate(taskId, updates);
    setTasks((current) => current.map((task) => (task.id === taskId ? { ...task, ...updates } : task)));
  };

  const handleStatusChange = async (task: Task, value: Task['status']) => {
    const completionPercentage = value === 'Completed' ? 100 : value === 'In Progress' ? Math.max(task.completionPercentage, 25) : task.completionPercentage;
    await updateTask(task.id, { status: value, completionPercentage });
  };

  const handleCompletionChange = async (task: Task, value: number) => {
    const status = value >= 100 ? 'Completed' : value > 0 ? 'In Progress' : 'Not Started';
    await updateTask(task.id, { completionPercentage: value, status });
  };

  const handleAddComment = async (taskId: string) => {
    const message = commentDrafts[taskId]?.trim();
    if (!message) return;
    const task = tasks.find((entry) => entry.id === taskId);
    if (!task) return;
    await updateTask(taskId, { comments: [...task.comments, message] });
    setCommentDrafts((current) => ({ ...current, [taskId]: '' }));
  };

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Employee Portal</p>
          <h1>My tasks</h1>
        </div>
      </div>

      <div className="toolbar">
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="All">All statuses</option>
          <option value="Not Started">Not Started</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Blocked">Blocked</option>
        </select>
        <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>
          <option value="All">All priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      <div className="stack-grid">
        {visibleTasks.map((task) => (
          <div key={task.id} className="card task-card-wide">
            <div className="task-title-row">
              <div>
                <h3>{task.title}</h3>
                <p className="muted">Due {task.dueDate}</p>
              </div>
              <span className={`badge ${task.priority.toLowerCase()}`}>{task.priority}</span>
            </div>
            <p>{task.description}</p>
            <div className="progress-stack">
              <div className="progress-bar"><div style={{ width: `${task.completionPercentage}%` }} /></div>
              <span>{task.completionPercentage}%</span>
            </div>
            <div className="meta-row">
              <label>
                Status
                <select value={task.status} onChange={(event) => handleStatusChange(task, event.target.value as Task['status'])}>
                  <option value="Not Started">Not Started</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Blocked">Blocked</option>
                </select>
              </label>
              <label>
                Completion
                <input type="range" min="0" max="100" value={task.completionPercentage} onChange={(event) => handleCompletionChange(task, Number(event.target.value))} />
              </label>
            </div>
            <div className="comment-box">
              <h4>Comments</h4>
              <div className="chip-row">
                {task.comments.map((comment, index) => <span key={`${task.id}-${index}`} className="pill">{comment}</span>)}
              </div>
              <div className="comment-form">
                <input value={commentDrafts[task.id] ?? ''} onChange={(event) => setCommentDrafts((current) => ({ ...current, [task.id]: event.target.value }))} placeholder="Add a note" />
                <button className="icon-btn" onClick={() => handleAddComment(task.id)} aria-label="Add comment">
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default EmployeeTasks;
