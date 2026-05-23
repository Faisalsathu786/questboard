import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Tasks from './components/Tasks';
import Leaderboard from './components/Leaderboard';
import Admin from './components/Admin';
import './App.css';

function AppContent() {
  const [page, setPage] = useState('dashboard');
  const { wallet } = useAuth();

  if (!wallet) {
    return (
      <div className="app">
        <Header page={page} setPage={setPage} />
        <div className="hero-page">
          <div className="hero-box">
            <h1>🏆 QuestBoard</h1>
            <h2>Complete Tasks. Earn Points. Get Tokens.</h2>
            <p>Connect your wallet to start earning points. Every task completed brings you closer to token rewards.</p>
            <div className="hero-features">
              <div>🎙️ Voice Tasks</div>
              <div>🐦 Social Tasks</div>
              <div>☀️ Daily Check-ins</div>
              <div>🏅 Leaderboard</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <DataProvider>
      <div className="app">
        <Header page={page} setPage={setPage} />
        <main className="main-content">
          {page === 'dashboard' && <Dashboard />}
          {page === 'tasks' && <Tasks />}
          {page === 'leaderboard' && <Leaderboard />}
          {page === 'admin' && <Admin />}
        </main>
      </div>
    </DataProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
