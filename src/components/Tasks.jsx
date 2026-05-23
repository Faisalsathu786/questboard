import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

const CATEGORIES = ['all', 'social', 'engagement', 'content', 'growth'];
const ICONS = { social: '🐦', engagement: '📅', content: '🎙️', growth: '📢', referral: '🔗', daily: '☀️', voice: '🎤' };

export default function Tasks() {
  const { wallet } = useAuth();
  const { tasks, taskCompletions, completeTask } = useData();
  const [filter, setFilter] = useState('all');
  const [proof, setProof] = useState({});

  const activeTasks = tasks.filter(t => t.active && (filter === 'all' || t.category === filter));
  const isDone = (id) => taskCompletions[`${wallet}_${id}`];

  return (
    <div className="page">
      <div className="tasks-header">
        <h2>Available Tasks</h2>
        <div className="filter-bar">
          {CATEGORIES.map(c => (
            <button key={c} className={`filter-btn ${filter===c?'active':''}`}
              onClick={() => setFilter(c)}>
              {c === 'all' ? 'All' : c.charAt(0).toUpperCase() + c.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {activeTasks.length === 0 && (
        <div className="empty-state">No tasks in this category yet. Check back soon!</div>
      )}

      <div className="task-grid">
        {activeTasks.map(task => {
          const done = isDone(task.id);
          return (
            <div key={task.id} className={`task-card ${done ? 'done' : ''}`}>
              <div className="task-icon">{ICONS[task.type] || '✅'}</div>
              <div className="task-body">
                <h3>{task.title}</h3>
                <div className="task-meta">
                  <span className="task-cat">{task.category}</span>
                  <span className="task-pts">+{task.points} pts</span>
                </div>
                {task.link && (
                  <a href={task.link} target="_blank" rel="noopener noreferrer" className="task-link">
                    Open Link →
                  </a>
                )}
                {done && <div className="task-done-badge">✓ Completed</div>}
                {!done && (
                  <button className="btn-do-task"
                    onClick={() => {
                      if (window.confirm(`Complete "${task.title}" for +${task.points} pts?`)) {
                        completeTask(task.id, task.points);
                      }
                    }}>
                    Complete Task
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
