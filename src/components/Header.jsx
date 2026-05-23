import { useAuth } from '../context/AuthContext';

export default function Header({ page, setPage }) {
  const { wallet, user, connect, disconnect, connecting, isAdmin } = useAuth();

  return (
    <header className="header">
      <div className="header-left">
        <h1 className="logo" onClick={() => setPage('dashboard')}>
          🏆 QuestBoard
        </h1>
        <nav className="nav-links">
          {['dashboard','tasks','leaderboard'].map(p => (
            <button key={p} className={`nav-btn ${page===p?'active':''}`}
              onClick={() => setPage(p)}>
              {p.charAt(0).toUpperCase()+p.slice(1)}
            </button>
          ))}
          {isAdmin && (
            <button className={`nav-btn admin-btn ${page==='admin'?'active':''}`}
              onClick={() => setPage('admin')}>
              Admin
            </button>
          )}
        </nav>
      </div>
      <div className="header-right">
        {wallet ? (
          <div className="wallet-info">
            <span className="wallet-name">{user?.name || 'User'}</span>
            <span className="wallet-addr">{wallet.slice(0,6)}...{wallet.slice(-4)}</span>
            <button className="btn-disconnect" onClick={disconnect}>Disconnect</button>
          </div>
        ) : (
          <button className="btn-connect" onClick={connect} disabled={connecting}>
            {connecting ? 'Connecting...' : 'Connect Wallet'}
          </button>
        )}
      </div>
    </header>
  );
}
