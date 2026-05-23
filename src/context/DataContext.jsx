import { createContext, useContext, useReducer, useCallback } from 'react';
import { useAuth } from './AuthContext';

const DataContext = createContext(null);
export const useData = () => useContext(DataContext);

const TASKS_KEY = 'qb_tasks';
const POINTS_KEY = 'qb_points';
const COMPLETIONS_KEY = 'qb_completions';

function load(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

const DEFAULT_TASKS = [
  { id: 1, title: 'Follow @DonutAI on X', type: 'social', platform: 'x', link: 'https://x.com/DonutAI', points: 50, category: 'social', active: true },
  { id: 2, title: 'Retweet latest post', type: 'social', platform: 'x', link: 'https://x.com/DonutAI', points: 30, category: 'social', active: true },
  { id: 3, title: 'Like & Comment on post', type: 'social', platform: 'x', link: 'https://x.com/DonutAI', points: 20, category: 'social', active: true },
  { id: 4, title: 'Daily Check-in', type: 'daily', platform: null, points: 10, category: 'engagement', active: true },
  { id: 5, title: 'Voice: Read a crypto news headline', type: 'voice', platform: null, points: 40, category: 'content', active: true },
  { id: 6, title: 'Voice: Explain a DeFi term', type: 'voice', platform: null, points: 60, category: 'content', active: true },
  { id: 7, title: 'Join Discord Server', type: 'social', platform: 'discord', link: 'https://discord.gg/donut', points: 35, category: 'social', active: true },
  { id: 8, title: 'Share referral link to 3 friends', type: 'referral', platform: null, points: 100, category: 'growth', active: true },
];

function reducer(state, action) {
  switch (action.type) {
    case 'INIT': return { ...state, ...action.data };
    case 'COMPLETE_TASK': {
      const { taskId, wallet } = action;
      const points = load(POINTS_KEY, {});
      const completions = load(COMPLETIONS_KEY, {});
      const key = `${wallet}_${taskId}`;
      if (completions[key]) return state;
      completions[key] = Date.now();
      save(COMPLETIONS_KEY, completions);
      points[wallet] = (points[wallet] || 0) + action.points;
      save(POINTS_KEY, points);
      const today = new Date().toDateString();
      const daily = (load('qb_daily', {})[`${wallet}_${today}`] || 0) + action.points;
      const dailyData = load('qb_daily', {});
      dailyData[`${wallet}_${today}`] = daily;
      save('qb_daily', dailyData);
      return { ...state, points, completions, dailyPoints: { ...state.dailyPoints, [wallet]: daily } };
    }
    case 'ADD_TASK': {
      const tasks = load(TASKS_KEY, DEFAULT_TASKS);
      const id = Date.now();
      tasks.push({ ...action.task, id, active: true });
      save(TASKS_KEY, tasks);
      return { ...state, tasks };
    }
    case 'EDIT_TASK': {
      let tasks = load(TASKS_KEY, DEFAULT_TASKS);
      const idx = tasks.findIndex(t => t.id === action.task.id);
      if (idx >= 0) tasks[idx] = action.task;
      save(TASKS_KEY, tasks);
      return { ...state, tasks };
    }
    case 'TOGGLE_TASK': {
      let tasks = load(TASKS_KEY, DEFAULT_TASKS);
      const t = tasks.find(t => t.id === action.id);
      if (t) t.active = !t.active;
      save(TASKS_KEY, tasks);
      return { ...state, tasks };
    }
    case 'DELETE_TASK': {
      let tasks = load(TASKS_KEY, DEFAULT_TASKS).filter(t => t.id !== action.id);
      save(TASKS_KEY, tasks);
      return { ...state, tasks };
    }
    default: return state;
  }
}

export function DataProvider({ children }) {
  const { wallet } = useAuth();
  const tasks = load(TASKS_KEY, DEFAULT_TASKS);
  const points = load(POINTS_KEY, {});
  const completions = load(COMPLETIONS_KEY, {});
  const today = new Date().toDateString();
  const daily = (load('qb_daily', {})[`${wallet}_${today}`] || 0);

  const [state, dispatch] = useReducer(reducer, { tasks, points, completions, dailyPoints: { [wallet]: daily } });

  const completeTask = useCallback((taskId, pts) => {
    if (!wallet) return;
    dispatch({ type: 'COMPLETE_TASK', taskId, wallet, points: pts });
  }, [wallet]);

  const userPoints = wallet ? (state.points[wallet] || 0) : 0;
  const taskCompletions = wallet ? state.completions : {};
  const dailyPoints = wallet ? (state.dailyPoints[wallet] || 0) : 0;

  return (
    <DataContext.Provider value={{ ...state, completeTask, userPoints, taskCompletions, dailyPoints, dispatch }}>
      {children}
    </DataContext.Provider>
  );
}
