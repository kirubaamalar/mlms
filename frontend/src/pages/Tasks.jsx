import { useState, useEffect } from 'react';
import { addTask, getTodayTasks, getTaskCompletion, deleteTask } from '../services/api';
import { Plus, Trash2, CheckCircle2, Circle, Target } from 'lucide-react';

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [completion, setCompletion] = useState({ completion: 0, total: 0, done: 0 });
  const [newTask, setNewTask] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [tasksRes, compRes] = await Promise.all([
        getTodayTasks(),
        getTaskCompletion(),
      ]);
      setTasks(tasksRes.data);
      setCompletion(compRes.data);
    } catch (err) {
      console.error('Failed to load tasks', err);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setLoading(true);
    try {
      await addTask({
        name: newTask.trim(),
        status: 'not done',
        date: new Date().toISOString().split('T')[0],
      });
      setNewTask('');
      loadData();
    } catch (err) {
      console.error('Failed to add task', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (task) => {
    try {
      await addTask({
        id: task.id,
        name: task.name,
        status: task.status === 'done' ? 'not done' : 'done',
      });
      loadData();
    } catch (err) {
      console.error('Failed to update task', err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTask(id);
      loadData();
    } catch (err) {
      console.error('Failed to delete task', err);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
        Task Tracker ✅
      </h2>

      {/* Completion Card */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-6">
          {/* Circular progress */}
          <div className="relative w-24 h-24 flex-shrink-0">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" strokeWidth="8" style={{ stroke: 'var(--border-color)' }} />
              <circle
                cx="50" cy="50" r="40" fill="none" strokeWidth="8"
                strokeLinecap="round"
                stroke="#6366f1"
                strokeDasharray={`${(completion.completion / 100) * 251.3} 251.3`}
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                {completion.completion}%
              </span>
            </div>
          </div>

          <div className="flex-1">
            <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              Today's Progress
            </h3>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {completion.done} of {completion.total} tasks completed
            </p>
            <div className="progress-bar mt-3" style={{ height: '10px' }}>
              <div
                className="progress-bar-fill"
                style={{
                  width: `${completion.completion}%`,
                  background: completion.completion === 100
                    ? 'linear-gradient(90deg, #10b981, #059669)'
                    : 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                }}
              />
            </div>
          </div>

          <Target size={40} style={{ color: 'var(--text-muted)', opacity: 0.3 }} />
        </div>
      </div>

      {/* Add Task */}
      <form onSubmit={handleAdd} className="glass-card p-4 flex gap-3">
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="Add a new task..."
          className="flex-1"
        />
        <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 whitespace-nowrap">
          <Plus size={16} />
          {loading ? 'Adding...' : 'Add Task'}
        </button>
      </form>

      {/* Task List */}
      <div className="space-y-2">
        {tasks.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <Target size={40} className="mx-auto mb-3" style={{ color: 'var(--text-muted)', opacity: 0.5 }} />
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              No tasks for today. Start by adding one above!
            </p>
          </div>
        ) : (
          tasks.map((task, i) => (
            <div
              key={task.id}
              className="glass-card p-4 flex items-center gap-3 group"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              {/* Toggle */}
              <button
                onClick={() => toggleStatus(task)}
                className="flex-shrink-0 cursor-pointer transition-transform hover:scale-110"
              >
                {task.status === 'done' ? (
                  <CheckCircle2 size={22} style={{ color: '#10b981' }} />
                ) : (
                  <Circle size={22} style={{ color: 'var(--text-muted)' }} />
                )}
              </button>

              {/* Name */}
              <span
                className="flex-1 text-sm transition-all"
                style={{
                  color: task.status === 'done' ? 'var(--text-muted)' : 'var(--text-primary)',
                  textDecoration: task.status === 'done' ? 'line-through' : 'none',
                }}
              >
                {task.name}
              </span>

              {/* Status badge */}
              <span
                className="text-xs px-2.5 py-1 rounded-lg font-medium"
                style={{
                  background: task.status === 'done' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                  color: task.status === 'done' ? '#10b981' : '#f59e0b',
                }}
              >
                {task.status === 'done' ? 'Done' : 'Pending'}
              </span>

              {/* Delete */}
              <button
                onClick={() => handleDelete(task.id)}
                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg transition-all cursor-pointer"
                style={{ color: '#ef4444' }}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
