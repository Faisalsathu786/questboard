import { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';

function load(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }

export default function Admin() {
  const { isAdmin } = useAuth();
  const { tasks, points, dispatch } = useData();
  const [form, setForm] = useState({ title: '', type: 'social', platform: '', link: '', points: 10, category: 'social' });
  const [editing, setEditing] = useState(null);

  const users = load('qb_users', []);
  const sorted = [...users].sort((a, b) => (points[b.address] || 0) - (points[a.address] || 0));

  const reset = () => {
    setForm({ title: '', type: 'social', platform: '', link: '', points: 10, category: 'social' });
    setEditing(null);
  };

  const saveTask = () => {
    if (!form.title.trim()) return;
    if (editing) {
      dispatch({ type: 'EDIT_TASK', task: { ...form, id: editing } });
    } else {
      dispatch({ type: 'ADD_TASK', task: form });
    }
    reset();
  };

  const editTask = (t) => {
    setForm({ title: t.title, type: t.type, platform: t.platform || '', link: t.link || '', points: t.points, category: t.category });
    setEditing(t.id);
  };

  if (!isAdmin) return <div className="page"><h2>Access Denied</h2></div>;

  return (
    <div className="page">
      <h2>⚙️ Admin Panel</h2>

      {/* Task Form */}
      <div className="admin-card">
        <h3>{editing ? 'Edit Task' : 'Create New Task'}</h3>
        <div className="admin-form">
          <input placeholder="Task title" value={form.title}
            onChange={e => setForm({...form, title: e.target.value})} />
          <div className="form-row">
            <select value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
              <option value="social">Social</option>
              <option value="voice">Voice</option>
              <option value="daily">Daily Check-in</option>
              <option value="referral">Referral</option>
            </select>
            <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
              <option value="social">Social</option>
              <option value="engagement">Engagement</option>
              <option value="content">Content</option>
              <option value="growth">Growth</option>
            </select>
            <input type="number" placeholder="Points" value={form.points}
              onChange={e => setForm({...form, points: Number(e.target.value)})} />
          </div>
          <div className="form-row">
            <input placeholder="Platform (x/discord)" value={form.platform}
              onChange={e => setForm({...form, platform: e.target.value})} />
            <input placeholder="Link URL" value={form.link}
              onChange={e => setForm({...form, link: e.target.value})} />
          </div>
          <div className="form-actions">
            <button className="btn-primary" onClick={saveTask}>
              {editing ? 'Update Task' : 'Add Task'}
            </button>
            {editing && <button className="btn-ghost" onClick={reset}>Cancel</button>}
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="admin-card">
        <h3>All Tasks ({tasks.length})</h3>
        <div className="admin-task-list">
          {tasks.map(t => (
            <div key={t.id} className={`admin-task-row ${!t.active?'inactive':''}`}>
              <span className="admin-task-title">{t.title}</span>
              <span className="admin-task-pts">+{t.points}pts</span>
              <span className={`admin-task-status ${t.active?'active':'inactive'}`}>{t.active?'Active':'Hidden'}</span>
              <button onClick={() => editTask(t)}>Edit</button>
              <button onClick={() => dispatch({type:'TOGGLE_TASK', id:t.id})}>
                {t.active ? 'Hide' : 'Show'}
              </button>
              <button className="btn-danger" onClick={() => { if(window.confirm('Delete?')) dispatch({type:'DELETE_TASK', id:t.id}) }}>
                Del
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Users */}
      <div className="admin-card">
        <h3>Users ({users.length})</h3>
        <div className="admin-user-list">
          {sorted.map(u => (
            <div key={u.address} className="admin-user-row">
              <span>{u.name || u.address.slice(0,8)}</span>
              <span>{u.address.slice(0,6)}...{u.address.slice(-4)}</span>
              <span><b>{points[u.address] || 0}</b> pts</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
