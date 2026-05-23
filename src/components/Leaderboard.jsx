import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

function load(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }

export default function Leaderboard() {
  const { wallet } = useAuth();
  const { points } = useData();
  const [period, setPeriod] = useState('all');
  const users = load('qb_users', []);

  let rankings = users.map(u => ({
    address: u.address,
    name: u.name || `User_${u.address.slice(2,6)}`,
    points: points[u.address] || 0,
    joinedAt: u.joinedAt,
  })).sort((a,b) => b.points - a.points);

  const medals = ['🥇','🥈','🥉'];

  return (
    <div className="page">
      <div className="lb-header">
        <h2>🏆 Leaderboard</h2>
        <div className="period-tabs">
          {['all','weekly','daily'].map(p => (
            <button key={p} className={`filter-btn ${period===p?'active':''}`}
              onClick={() => setPeriod(p)}>
              {p==='all'?'All Time':p==='weekly'?'This Week':'Today'}
            </button>
          ))}
        </div>
      </div>

      {rankings.length === 0 && (
        <div className="empty-state">No players yet. Be the first to earn points!</div>
      )}

      <div className="lb-table">
        <div className="lb-row lb-head">
          <span>#</span><span>Player</span><span>Points</span>
        </div>
        {rankings.map((r, i) => (
          <div key={r.address} className={`lb-row ${r.address===wallet?'me':''}`}>
            <span className="lb-rank">{i < 3 ? medals[i] : `#${i+1}`}</span>
            <span className="lb-name">{r.name} {r.address===wallet&&'(You)'}</span>
            <span className="lb-pts">{r.points.toLocaleString()}</span>
          </div>
        ))}
      </div>

      <div className="future-note" style={{ marginTop: 24 }}>
        <p>🏅 Top 10 weekly earners will receive bonus token rewards when the token launches.</p>
      </div>
    </div>
  );
}
