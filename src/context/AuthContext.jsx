import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const USERS_KEY = 'qb_users';
const SESSION_KEY = 'qb_session';
const POINTS_KEY = 'qb_points';
const TASKS_KEY = 'qb_tasks';
const COMPLETIONS_KEY = 'qb_completions';
const ADMIN_ADDRESS = '0xD2b0082c89516Fd2349dF1179200E1B57c803119';

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

export function AuthProvider({ children }) {
  const [wallet, setWallet] = useState(null);
  const [user, setUser] = useState(null);
  const [connecting, setConnecting] = useState(false);

  const getSigner = async () => {
    if (!window.ethereum) throw new Error('No wallet');
    const p = new ethers.BrowserProvider(window.ethereum);
    await p.send('eth_requestAccounts', []);
    return p.getSigner();
  };

  const connect = async () => {
    try {
      setConnecting(true);
      const signer = await getSigner();
      const addr = (await signer.getAddress()).toLowerCase();
      setWallet(addr);

      let users = load(USERS_KEY, []);
      let u = users.find(x => x.address === addr);
      if (!u) {
        u = { address: addr, name: `User_${addr.slice(2,6)}`, joinedAt: Date.now() };
        users.push(u);
        save(USERS_KEY, users);
      }
      setUser(u);
      save(SESSION_KEY, addr);
    } catch (e) {
      console.error('connect', e);
    } finally { setConnecting(false); }
  };

  const disconnect = () => {
    setWallet(null);
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  };

  const updateName = (name) => {
    if (!wallet) return;
    let users = load(USERS_KEY, []);
    const idx = users.findIndex(x => x.address === wallet);
    if (idx >= 0) users[idx].name = name;
    save(USERS_KEY, users);
    setUser(users[idx]);
  };

  useEffect(() => {
    const s = localStorage.getItem(SESSION_KEY);
    if (s) {
      const users = load(USERS_KEY, []);
      const u = users.find(x => x.address === s);
      if (u) { setWallet(s); setUser(u); }
    }
  }, []);

  const isAdmin = wallet === ADMIN_ADDRESS.toLowerCase();

  return (
    <AuthContext.Provider value={{ wallet, user, connect, disconnect, connecting, updateName, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}
