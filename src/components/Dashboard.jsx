import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

export default function Dashboard() {
  const { user, updateName, isAdmin } = useAuth();
  const { userPoints, dailyPoints, tasks, taskCompletions } = useData();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');

  const totalTasks = tasks.filter(t => t.active).length;
  const completed = Object.keys(taskCompletions).filter(k => k.startsWith(user?.address)).length;
  const rankData = Object.entries(useData().points).sort((a,b) => b[1] - a[1]);
  const rank = rankData.findIndex(([a]) => a === user?.address) + 1;

  return (
    <div className="page">
      <div className="dashboard-top">
        <div className="greeting">
          <h2>Welcome back, {user?.name || 'User'}!</h2>
          <p>Complete tasks, earn points, climb the leaderboard.</p>
        </div>
        {editing ? (
          <div className="name-edit">
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
            <button onClick={() => { updateName(name); setEditing(false); }}>Save</button>
            <button className="btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        ) : (
          <button className="btn-ghost" onClick={() => setEditing(true)}>Edit Name</button>
        )}
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{userPoints.toLocaleString()}</div>
          <div className="stat-label">Total Points</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{dailyPoints}</div>
          <div className="stat-label">Today's Points</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{completed}/{totalTasks}</div>
          <div className="stat-label">Tasks Done</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">#{rank || '-'}</div>
          <div className="stat-label">Your Rank</div>
        </div>
      </div>

      <div className="future-note">
        <h3>🚀 Coming Soon</h3>
        <p>Earned points will be convertible to tokens in the future. The more you earn now, the more you'll get!</p>
      </div>
    </div>
  );
}
