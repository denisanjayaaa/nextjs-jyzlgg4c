'use client';

import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
  createContext,
  useContext,
  type ReactNode,
  type ClipboardEvent,
  type ChangeEvent,
} from 'react';
import { createClient } from '@supabase/supabase-js';
import type { User } from '@supabase/supabase-js';
import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  Wallet,
  FileSpreadsheet,
  CalendarDays,
  Settings,
  Plus,
  Trash2,
  Copy,
  Upload,
  Download,
  Menu,
  X,
  Search,
  Sun,
  Moon,
  Pin,
  Bell,
  AlertTriangle,
  Clock,
  CalendarCheck,
  ChevronDown,
  ChevronUp,
  GripVertical,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Mail,
  Lock,
  Loader2,
  User,
  Shield,
  Smartphone,
  Circle,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownRight,
  LogOut,
  type LucideIcon,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  DragDropContext,
  Droppable,
  Draggable,
  type DropResult,
  type DraggableProvided,
  type DraggableStateSnapshot,
  type DroppableProvided,
  type DroppableStateSnapshot,
} from '@hello-pangea/dnd';

// ═══════ SUPABASE CLIENT ═══════
const supabase = createClient(
  'https://tomymtrgrxtpeaqajjie.supabase.co',
  'sb_publishable_Sj6EoSPEghb3l4_QLFMR6Q_0wh5mqxL'
);
type ActiveTab =
  | 'dashboard'
  | 'notes'
  | 'tasks'
  | 'calendar'
  | 'finance'
  | 'csv'
  | 'profile';
interface Note {
  id: string;
  title: string;
  content: string;
  is_pinned: boolean;
  folder_path: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}
interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  due_date: string | null;
  parent_id: string | null;
  created_at: string;
  updated_at: string;
}
interface Transaction {
  id: string;
  wallet_name: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  transaction_date: string;
  created_at: string;
}
interface SearchResult {
  id: string;
  module: ActiveTab;
  moduleLabel: string;
  icon: LucideIcon;
  title: string;
  subtitle: string;
  color: string;
}

// ═══════ AUTH CONTEXT ═══════
const AuthContext = createContext<{
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
}>({ user: null, loading: true, signOut: async () => {} });
// function AuthProvider({ children }: { children: ReactNode }) {
//   const [user, setUser] = useState<User | null>(null);
//   const [loading, setLoading] = useState(true);
//   useEffect(() => {
//     supabase.auth
//       .getSession()
//       .then(({ data: { session } }) => setUser(session?.user ?? null))
//       .finally(() => setLoading(false));
//     const {
//       data: { subscription },
//     } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
//     return () => subscription.unsubscribe();
//   }, []);
//   const signOut = async () => {
//     await supabase.auth.signOut();
//   };
//   return (
//     <AuthContext.Provider value={{ user, loading, signOut }}>
//       {children}
//     </AuthContext.Provider>
//   );
// }
function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Demo mode: langsung login tanpa Supabase
    setUser({ id: 'demo-user', email: 'demo@omnitask.app' } as User);
    setLoading(false);
  }, []);

  const signOut = async () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth');
  return ctx;
}

// ═══════ THEME CONTEXT ═══════
const ThemeContext = createContext<{
  isDark: boolean;
  toggleTheme: () => void;
}>({ isDark: false, toggleTheme: () => {} });
function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const s = localStorage.getItem('omnitask-theme');
    if (s === 'light' || s === 'dark') setTheme(s);
    else
      setTheme(
        window.matchMedia('(prefers-color-scheme:dark)').matches
          ? 'dark'
          : 'light'
      );
    setMounted(true);
  }, []);
  useEffect(() => {
    if (!mounted) return;
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('omnitask-theme', theme);
  }, [theme, mounted]);
  if (!mounted) return <div style={{ visibility: 'hidden' }}>{children}</div>;
  return (
    <ThemeContext.Provider
      value={{
        isDark: theme === 'dark',
        toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
function useTheme() {
  return useContext(ThemeContext);
}

// ═══════ HOOKS ═══════
// function useSupabaseNotes() {
//   const { user } = useAuth();
//   const [notes, setNotes] = useState<Note[]>([]);
//   const [loading, setLoading] = useState(true);
//   const fetch = useCallback(async () => {
//     if (!user) return;
//     setLoading(true);
//     const { data } = await supabase
//       .from('notes')
//       .select('*')
//       .order('is_pinned', { ascending: false })
//       .order('updated_at', { ascending: false });
//     if (data) setNotes(data);
//     setLoading(false);
//   }, [user]);
//   useEffect(() => {
//     fetch();
//   }, [fetch]);
//   const add = useCallback(async (t: string, c: string) => {
//     const { data } = await supabase
//       .from('notes')
//       .insert({ title: t, content: c })
//       .select()
//       .single();
//     if (data) setNotes((p) => [data, ...p]);
//     return data;
//   }, []);
//   const togglePin = useCallback(async (id: string, cur: boolean) => {
//     const { data } = await supabase
//       .from('notes')
//       .update({ is_pinned: !cur })
//       .eq('id', id)
//       .select()
//       .single();
//     if (data) setNotes((p) => p.map((n) => (n.id === id ? data : n)));
//   }, []);
//   const del = useCallback(async (id: string) => {
//     await supabase.from('notes').delete().eq('id', id);
//     setNotes((p) => p.filter((n) => n.id !== id));
//   }, []);
//   return {
//     notes,
//     loading,
//     addNote: add,
//     togglePinNote: togglePin,
//     deleteNote: del,
//   };
// }
function useSupabaseNotes() {
  const [notes, setNotes] = useState<Note[]>([
    {
      id: '1',
      title: 'Ide Bisnis Baru',
      content: 'Membuat SaaS produktivitas all-in-one',
      is_pinned: true,
      folder_path: '/',
      tags: [],
      created_at: '',
      updated_at: '',
    },
    {
      id: '2',
      title: 'Daftar Belanja',
      content: 'Kopi, susu, beras, sabun',
      is_pinned: false,
      folder_path: '/',
      tags: [],
      created_at: '',
      updated_at: '',
    },
    {
      id: '3',
      title: 'Catatan Meeting',
      content: 'Q1 review dengan tim — target bulan depan 1000 user',
      is_pinned: false,
      folder_path: '/',
      tags: [],
      created_at: '',
      updated_at: '',
    },
  ]);
  const [loading, setLoading] = useState(false);
  const addNote = useCallback(async (title: string, content: string) => {
    const newNote: Note = {
      id: Date.now().toString(),
      title,
      content,
      is_pinned: false,
      folder_path: '/',
      tags: [],
      created_at: '',
      updated_at: '',
    };
    setNotes((p) => [newNote, ...p]);
  }, []);
  const togglePinNote = useCallback(async (id: string, cur: boolean) => {
    setNotes((p) =>
      p.map((n) => (n.id === id ? { ...n, is_pinned: !cur } : n))
    );
  }, []);
  const deleteNote = useCallback(async (id: string) => {
    setNotes((p) => p.filter((n) => n.id !== id));
  }, []);
  return { notes, loading, addNote, togglePinNote, deleteNote };
}

// function useSupabaseTasks() {
//   const { user } = useAuth();
//   const [tasks, setTasks] = useState<Task[]>([]);
//   const [loading, setLoading] = useState(true);
//   const fetch = useCallback(async () => {
//     if (!user) return;
//     setLoading(true);
//     const { data } = await supabase
//       .from('tasks')
//       .select('*')
//       .order('created_at', { ascending: false });
//     if (data) setTasks(data);
//     setLoading(false);
//   }, [user]);
//   useEffect(() => {
//     fetch();
//   }, [fetch]);
//   const add = useCallback(
//     async (t: string, p: Task['priority'] = 'medium', d?: string) => {
//       const { data } = await supabase
//         .from('tasks')
//         .insert({ title: t, priority: p, due_date: d || null })
//         .select()
//         .single();
//       if (data) setTasks((prev) => [data, ...prev]);
//     },
//     []
//   );
//   const updateStatus = useCallback(async (id: string, s: Task['status']) => {
//     const { data } = await supabase
//       .from('tasks')
//       .update({ status: s })
//       .eq('id', id)
//       .select()
//       .single();
//     if (data) setTasks((p) => p.map((t) => (t.id === id ? data : t)));
//   }, []);
//   const del = useCallback(async (id: string) => {
//     await supabase.from('tasks').delete().eq('id', id);
//     setTasks((p) => p.filter((t) => t.id !== id));
//   }, []);
//   return {
//     tasks,
//     loading,
//     addTask: add,
//     updateTaskStatus: updateStatus,
//     deleteTask: del,
//   };
// }
function useSupabaseTasks() {
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: '1',
      title: 'Selesaikan prototype UI',
      description: '',
      status: 'in_progress',
      priority: 'high',
      due_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      parent_id: null,
      created_at: '',
      updated_at: '',
    },
    {
      id: '2',
      title: 'Review laporan keuangan',
      description: '',
      status: 'todo',
      priority: 'medium',
      due_date: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      parent_id: null,
      created_at: '',
      updated_at: '',
    },
    {
      id: '3',
      title: 'Beli domain omnitask.id',
      description: '',
      status: 'done',
      priority: 'low',
      due_date: null,
      parent_id: null,
      created_at: '',
      updated_at: '',
    },
    {
      id: '4',
      title: 'Install & setup database',
      description: '',
      status: 'todo',
      priority: 'high',
      due_date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      parent_id: null,
      created_at: '',
      updated_at: '',
    },
  ]);
  const [loading, setLoading] = useState(false);
  const addTask = useCallback(
    async (
      title: string,
      priority: Task['priority'] = 'medium',
      due_date?: string
    ) => {
      const t: Task = {
        id: Date.now().toString(),
        title,
        description: '',
        status: 'todo',
        priority,
        due_date: due_date || null,
        parent_id: null,
        created_at: '',
        updated_at: '',
      };
      setTasks((p) => [t, ...p]);
    },
    []
  );
  const updateTaskStatus = useCallback(
    async (id: string, status: Task['status']) => {
      setTasks((p) => p.map((t) => (t.id === id ? { ...t, status } : t)));
    },
    []
  );
  const deleteTask = useCallback(async (id: string) => {
    setTasks((p) => p.filter((t) => t.id !== id));
  }, []);
  return { tasks, loading, addTask, updateTaskStatus, deleteTask };
}

// function useSupabaseTransactions() {
//   const { user } = useAuth();
//   const [tx, setTx] = useState<Transaction[]>([]);
//   const [loading, setLoading] = useState(true);
//   const fetch = useCallback(async () => {
//     if (!user) return;
//     setLoading(true);
//     const { data } = await supabase
//       .from('transactions')
//       .select('*')
//       .order('transaction_date', { ascending: false });
//     if (data) setTx(data);
//     setLoading(false);
//   }, [user]);
//   useEffect(() => {
//     fetch();
//   }, [fetch]);
//   const add = useCallback(
//     async (
//       type: 'income' | 'expense',
//       amt: number,
//       cat: string,
//       desc: string = ''
//     ) => {
//       const { data } = await supabase
//         .from('transactions')
//         .insert({ type, amount: amt, category: cat, description: desc })
//         .select()
//         .single();
//       if (data) setTx((p) => [data, ...p]);
//     },
//     []
//   );
//   const del = useCallback(async (id: string) => {
//     await supabase.from('transactions').delete().eq('id', id);
//     setTx((p) => p.filter((t) => t.id !== id));
//   }, []);
//   const ti = tx
//     .filter((t) => t.type === 'income')
//     .reduce((a, t) => a + Number(t.amount), 0);
//   const te = tx
//     .filter((t) => t.type === 'expense')
//     .reduce((a, t) => a + Number(t.amount), 0);
//   return {
//     transactions: tx,
//     loading,
//     totalIncome: ti,
//     totalExpense: te,
//     balance: ti - te,
//     addTransaction: add,
//     deleteTransaction: del,
//   };
// }
function useSupabaseTransactions() {
  const [tx, setTx] = useState<Transaction[]>([
    {
      id: '1',
      wallet_name: 'Cash',
      type: 'income',
      amount: 15000000,
      category: 'Gaji',
      description: 'Transfer bulan ini',
      transaction_date: new Date().toISOString().split('T')[0],
      created_at: '',
    },
    {
      id: '2',
      wallet_name: 'Cash',
      type: 'expense',
      amount: 450000,
      category: 'Hiburan',
      description: 'Netflix & Spotify',
      transaction_date: new Date().toISOString().split('T')[0],
      created_at: '',
    },
    {
      id: '3',
      wallet_name: 'Cash',
      type: 'expense',
      amount: 1200000,
      category: 'Makanan',
      description: 'Makan malam keluarga',
      transaction_date: new Date().toISOString().split('T')[0],
      created_at: '',
    },
    {
      id: '4',
      wallet_name: 'Cash',
      type: 'expense',
      amount: 250000,
      category: 'Transport',
      description: 'Bensin seminggu',
      transaction_date: new Date().toISOString().split('T')[0],
      created_at: '',
    },
    {
      id: '5',
      wallet_name: 'Cash',
      type: 'income',
      amount: 500000,
      category: 'Freelance',
      description: 'Design logo',
      transaction_date: new Date().toISOString().split('T')[0],
      created_at: '',
    },
  ]);
  const [loading, setLoading] = useState(false);
  const addTransaction = useCallback(
    async (
      type: 'income' | 'expense',
      amount: number,
      category: string,
      description: string = ''
    ) => {
      const t: Transaction = {
        id: Date.now().toString(),
        wallet_name: 'Cash',
        type,
        amount,
        category,
        description,
        transaction_date: new Date().toISOString().split('T')[0],
        created_at: '',
      };
      setTx((p) => [t, ...p]);
    },
    []
  );
  const deleteTransaction = useCallback(async (id: string) => {
    setTx((p) => p.filter((t) => t.id !== id));
  }, []);
  const ti = tx
    .filter((t) => t.type === 'income')
    .reduce((a, t) => a + Number(t.amount), 0);
  const te = tx
    .filter((t) => t.type === 'expense')
    .reduce((a, t) => a + Number(t.amount), 0);
  return {
    transactions: tx,
    loading,
    totalIncome: ti,
    totalExpense: te,
    balance: ti - te,
    addTransaction,
    deleteTransaction,
  };
}

// ═══════ THEME TOGGLE ═══════
function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();
  return (
    <button
      onClick={toggleTheme}
      className={`relative inline-flex h-9 w-9 items-center justify-center rounded-lg transition-all ${
        isDark ? 'bg-slate-700 text-amber-400' : 'bg-gray-100 text-slate-600'
      }`}
    >
      {isDark ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}

// ═══════ AUTH FORM ═══════
function AuthForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'signup' | 'magic'>('login');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      if (mode === 'magic') {
        const { error } = await supabase.auth.signInWithOtp({ email });
        if (error) throw error;
        setMessage('📬 Cek email!');
      } else if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMessage('✅ Cek email untuk konfirmasi');
      }
    } catch (err: any) {
      setMessage(`❌ ${err.message}`);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-gray-200 dark:border-slate-700 p-8">
        <div className="text-center mb-8">
          <div className="bg-indigo-600 w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4 text-white font-black text-xl">
            O
          </div>
          <h1 className="text-2xl font-bold">OmniTask</h1>
          <p className="text-sm text-gray-500 mt-1">
            {mode === 'login'
              ? 'Masuk'
              : mode === 'signup'
              ? 'Daftar'
              : 'Magic Link'}
          </p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-sm font-medium block mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              required
              className="w-full p-2.5 text-sm border border-gray-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
          {mode !== 'magic' && (
            <div>
              <label className="text-sm font-medium block mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 karakter"
                minLength={6}
                required
                className="w-full p-2.5 text-sm border border-gray-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {mode === 'login'
              ? 'Masuk'
              : mode === 'signup'
              ? 'Daftar'
              : 'Kirim Link'}
          </button>
          {message && (
            <p className="text-sm text-center text-gray-600 bg-gray-50 dark:bg-slate-700/50 rounded-lg p-3">
              {message}
            </p>
          )}
        </form>
        <div className="mt-4 text-center text-sm space-y-1">
          {mode === 'login' ? (
            <>
              <button
                onClick={() => setMode('signup')}
                className="text-indigo-600 hover:underline block"
              >
                Belum punya akun?
              </button>
              <button
                onClick={() => setMode('magic')}
                className="text-indigo-600 hover:underline"
              >
                Magic Link
              </button>
            </>
          ) : (
            <button
              onClick={() => setMode('login')}
              className="text-indigo-600 hover:underline"
            >
              Sudah punya akun?
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════ EXPENSE CHART ═══════
function ExpenseChart({ transactions }: { transactions: Transaction[] }) {
  const ex = transactions.filter((t) => t.type === 'expense');
  if (ex.length === 0)
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl border p-5 text-center text-sm text-gray-400">
        Belum ada data
      </div>
    );
  const map = new Map<string, number>();
  ex.forEach((t) =>
    map.set(t.category, (map.get(t.category) || 0) + Number(t.amount))
  );
  const data = Array.from(map.entries())
    .map(([n, v]) => ({ name: n, value: v }))
    .sort((a, b) => b.value - a.value);
  const C = [
    '#EF4444',
    '#F59E0B',
    '#3B82F6',
    '#8B5CF6',
    '#10B981',
    '#EC4899',
    '#6366F1',
  ];
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border p-5 shadow-sm">
      <h3 className="font-semibold text-sm mb-4">📊 Pengeluaran</h3>
      <div className="h-[250px]">
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              outerRadius={90}
              innerRadius={45}
              dataKey="value"
              label={({ percent }) =>
                percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ''
              }
              labelLine={false}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={C[i % C.length]} stroke="transparent" />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) =>
                active && payload?.[0] ? (
                  <div className="bg-white dark:bg-slate-700 border rounded-lg shadow px-4 py-3 text-sm">
                    <p className="font-semibold">{payload[0].name}</p>
                    <p>Rp {Number(payload[0].value).toLocaleString('id-ID')}</p>
                  </div>
                ) : null
              }
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ═══════ DUE DATE REMINDER ═══════
function DueDateReminder({
  tasks,
  onTaskClick,
}: {
  tasks: Task[];
  onTaskClick?: () => void;
}) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState(false);
  const groups = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const tk = now.toDateString();
    const tm = new Date(now);
    tm.setDate(tm.getDate() + 1);
    const we = new Date(now);
    we.setDate(we.getDate() + 7);
    const g: {
      id: string;
      label: string;
      icon: LucideIcon;
      color: string;
      tasks: Task[];
    }[] = [];
    const add = (
      id: string,
      label: string,
      icon: LucideIcon,
      color: string,
      ts: Task[]
    ) => {
      if (ts.length) g.push({ id, label, icon, color, tasks: ts });
    };
    const ov: Task[] = [],
      td: Task[] = [],
      tom: Task[] = [],
      wk: Task[] = [];
    tasks.forEach((t) => {
      if (!t.due_date || t.status === 'done' || dismissed.has(t.id)) return;
      const d = new Date(t.due_date + 'T00:00:00');
      if (d < now) ov.push(t);
      else if (d.toDateString() === tk) td.push(t);
      else if (d.toDateString() === tm.toDateString()) tom.push(t);
      else if (d <= we) wk.push(t);
    });
    add('overdue', 'Terlambat', AlertTriangle, 'text-red-500', ov);
    add('today', 'Hari ini', Clock, 'text-amber-500', td);
    add('tomorrow', 'Besok', Clock, 'text-orange-500', tom);
    add('week', 'Minggu ini', CalendarCheck, 'text-blue-500', wk);
    return g;
  }, [tasks, dismissed]);
  const total = groups.reduce((s, g) => s + g.tasks.length, 0);
  const display = expanded
    ? groups
    : groups.map((g) => ({ ...g, tasks: g.tasks.slice(0, 5) }));
  if (total === 0)
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl border p-5">
        <div className="flex items-center gap-2 mb-2">
          <Bell size={18} className="text-emerald-500" />
          <h3 className="font-semibold text-sm">Pengingat</h3>
        </div>
        <p className="text-sm text-gray-500">✅ Semua aman</p>
      </div>
    );
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell size={18} className="text-amber-500" />
          <h3 className="font-semibold text-sm">Pengingat</h3>
        </div>
        <span className="text-xs font-bold text-white bg-amber-500 px-2 py-0.5 rounded-full">
          {total}
        </span>
      </div>
      <div className="divide-y">
        {display.map((g) => {
          const Icon = g.icon;
          return (
            <div key={g.id} className="px-5 py-3">
              <div className="flex items-center gap-2 mb-2">
                <Icon size={14} className={g.color} />
                <span className={`text-xs font-semibold uppercase ${g.color}`}>
                  {g.label}
                </span>
                <span className="text-[10px] font-bold text-white bg-gray-500 px-1.5 py-0.5 rounded-full ml-auto">
                  {g.tasks.length}
                </span>
              </div>
              {g.tasks.map((t) => {
                const diff = Math.round(
                  (new Date(t.due_date + 'T00:00:00').getTime() - Date.now()) /
                    86400000
                );
                return (
                  <button
                    key={t.id}
                    onClick={onTaskClick}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700/50 text-left"
                  >
                    <div
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        t.priority === 'high'
                          ? 'bg-red-500'
                          : t.priority === 'medium'
                          ? 'bg-amber-500'
                          : 'bg-blue-500'
                      }`}
                    />
                    <span className="flex-1 text-sm truncate">{t.title}</span>
                    <span
                      className={`text-[11px] font-medium shrink-0 ${
                        diff < 0
                          ? 'text-red-500'
                          : diff === 0
                          ? 'text-amber-600 font-bold'
                          : 'text-gray-400'
                      }`}
                    >
                      {diff < 0
                        ? `${diff} hari`
                        : diff === 0
                        ? 'Hari ini!'
                        : diff === 1
                        ? 'Besok'
                        : `${diff} hari`}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDismissed((p) => new Set(p).add(t.id));
                      }}
                      className="p-1 text-gray-300 hover:text-gray-500 opacity-0 group-hover:opacity-100"
                    >
                      <X size={12} />
                    </button>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
      {!expanded && total > 5 && (
        <button
          onClick={() => setExpanded(true)}
          className="w-full py-2 text-xs font-medium text-indigo-600 hover:bg-indigo-50 border-t"
        >
          <ChevronDown size={14} className="inline" /> Tampilkan semua ({total})
        </button>
      )}
      {dismissed.size > 0 && (
        <button
          onClick={() => setDismissed(new Set())}
          className="w-full text-center text-[11px] text-gray-400 hover:text-gray-600 py-2 border-t"
        >
          🔄 Tampilkan {dismissed.size} tugas
        </button>
      )}
    </div>
  );
}

// ═══════ GLOBAL SEARCH ═══════
function GlobalSearch({
  isOpen,
  onClose,
  onNavigate,
  notes,
  tasks,
  transactions,
}: {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (t: ActiveTab) => void;
  notes: Note[];
  tasks: Task[];
  transactions: Transaction[];
}) {
  const [q, setQ] = useState('');
  const [si, setSi] = useState(0);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (isOpen) {
      setQ('');
      setSi(0);
      setTimeout(() => ref.current?.focus(), 50);
    }
  }, [isOpen]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [isOpen, onClose]);
  const results = useMemo(() => {
    if (!q.trim()) return [];
    const query = q.toLowerCase();
    const m = (...f: string[]) =>
      f.some((f) => f.toLowerCase().includes(query));
    const r: SearchResult[] = [];
    notes.forEach((n) => {
      if (m(n.title, n.content))
        r.push({
          id: n.id,
          module: 'notes',
          moduleLabel: 'Catatan',
          icon: FileText,
          title: n.title,
          subtitle: n.content.slice(0, 60),
          color: 'text-blue-500',
        });
    });
    tasks.forEach((t) => {
      if (m(t.title))
        r.push({
          id: t.id,
          module: 'tasks',
          moduleLabel: 'Tugas',
          icon: CheckSquare,
          title: t.title,
          subtitle: t.status,
          color:
            t.priority === 'high'
              ? 'text-red-500'
              : t.priority === 'medium'
              ? 'text-amber-500'
              : 'text-blue-500',
        });
    });
    transactions.forEach((tx) => {
      if (m(tx.category, tx.description))
        r.push({
          id: tx.id,
          module: 'finance',
          moduleLabel: 'Keuangan',
          icon: Wallet,
          title: tx.category,
          subtitle: `Rp ${Number(tx.amount).toLocaleString('id-ID')}`,
          color: tx.type === 'income' ? 'text-emerald-500' : 'text-red-500',
        });
    });
    return r.slice(0, 30);
  }, [q, notes, tasks, transactions]);
  useEffect(() => setSi(0), [results.length]);
  const kd = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSi((p) => (p + 1) % Math.max(results.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSi((p) => (p - 1 + results.length) % Math.max(results.length, 1));
    } else if (e.key === 'Enter' && results[si]) {
      onNavigate(results[si].module);
      onClose();
    }
  };
  if (!isOpen) return null;
  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
        <div
          className="w-full max-w-xl bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-3 px-5 py-4 border-b">
            <Search size={20} className="text-gray-400 shrink-0" />
            <input
              ref={ref}
              type="text"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setSi(0);
              }}
              onKeyDown={kd}
              placeholder="Cari..."
              className="flex-1 bg-transparent text-base outline-none"
              autoComplete="off"
            />
            {q && (
              <button
                onClick={() => setQ('')}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <div className="max-h-[360px] overflow-y-auto p-2">
            {!q.trim() && (
              <div className="py-10 text-center text-sm text-gray-400">
                Ketik untuk mencari
              </div>
            )}
            {q.trim() && results.length === 0 && (
              <div className="py-10 text-center text-sm text-gray-400">
                Tidak ditemukan
              </div>
            )}
            {results.map((r, i) => {
              const Icon = r.icon;
              return (
                <button
                  key={`${r.module}-${r.id}`}
                  onClick={() => {
                    onNavigate(r.module);
                    onClose();
                  }}
                  onMouseEnter={() => setSi(i)}
                  className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                    i === si
                      ? 'bg-indigo-50 dark:bg-indigo-900/30'
                      : 'hover:bg-gray-50 dark:hover:bg-slate-700/50'
                  }`}
                >
                  <div
                    className={`mt-0.5 p-1.5 rounded-lg bg-gray-100 ${r.color}`}
                  >
                    <Icon size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{r.title}</p>
                    <p className="text-xs text-gray-400 truncate">
                      {r.subtitle}
                    </p>
                  </div>
                  <span className="shrink-0 text-[10px] text-gray-400 bg-gray-100 dark:bg-slate-700 px-2 py-0.5 rounded">
                    {r.moduleLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

// ═══════ KANBAN ═══════
function TaskCard({
  task,
  index,
  onDelete,
}: {
  task: Task;
  index: number;
  onDelete: (id: string) => void;
}) {
  const over =
    task.due_date &&
    task.status !== 'done' &&
    new Date(task.due_date + 'T00:00:00') < new Date(new Date().toDateString());
  return (
    <Draggable draggableId={task.id} index={index}>
      {(p: DraggableProvided, sn: DraggableStateSnapshot) => (
        <div
          ref={p.innerRef}
          {...p.draggableProps}
          className={`group relative bg-white dark:bg-slate-800 rounded-xl border transition-all ${
            sn.isDragging
              ? 'border-indigo-400 shadow-xl z-50'
              : 'border-gray-200 dark:border-slate-700'
          } ${over ? 'border-l-4 border-l-red-500' : ''}`}
        >
          <div className="flex items-start gap-2 p-3 pb-2">
            <div
              {...p.dragHandleProps}
              className="mt-0.5 text-gray-300 cursor-grab active:cursor-grabbing"
            >
              <GripVertical size={16} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{task.title}</p>
              {task.due_date && (
                <span
                  className={`inline-flex items-center gap-1 mt-1.5 text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                    over
                      ? 'bg-red-50 text-red-600'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  <CalendarDays size={10} />
                  {Math.round(
                    (new Date(task.due_date + 'T00:00:00').getTime() -
                      Date.now()) /
                      86400000
                  ) <= 0
                    ? 'Terlambat'
                    : new Date(task.due_date).toLocaleDateString('id-ID')}
                </span>
              )}
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task.id);
              }}
              className="mt-0.5 p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100"
            >
              <Trash2 size={14} />
            </button>
          </div>
          <div className="px-3 pb-3">
            <span
              className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                task.priority === 'high'
                  ? 'bg-red-50 text-red-600'
                  : task.priority === 'medium'
                  ? 'bg-amber-50 text-amber-600'
                  : 'bg-blue-50 text-blue-600'
              }`}
            >
              {task.priority}
            </span>
          </div>
        </div>
      )}
    </Draggable>
  );
}
function KanbanBoard({
  tasks,
  onUpdateStatus,
  onDelete,
  onAdd,
}: {
  tasks: Task[];
  onUpdateStatus: (id: string, s: Task['status']) => void;
  onDelete: (id: string) => void;
  onAdd: (title: string, priority: Task['priority'], dueDate?: string) => void;
}) {
  const [title, setTitle] = useState('');
  const [prio, setPrio] = useState<Task['priority']>('medium');
  const [due, setDue] = useState('');
  const [open, setOpen] = useState(false);
  const onEnd = useCallback(
    (r: DropResult) => {
      if (!r.destination) return;
      onUpdateStatus(
        r.draggableId,
        r.destination.droppableId as Task['status']
      );
    },
    [onUpdateStatus]
  );
  const cols = [
    { id: 'todo' as const, label: 'To Do', c: 'border-t-sky-500' },
    {
      id: 'in_progress' as const,
      label: 'In Progress',
      c: 'border-t-amber-500',
    },
    { id: 'done' as const, label: 'Done', c: 'border-t-emerald-500' },
  ];
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">📋 Kanban</h1>
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-medium"
        >
          <Plus size={16} /> Baru
        </button>
      </div>
      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            onAdd(title.trim(), prio, due || undefined);
            setTitle('');
            setPrio('medium');
            setDue('');
            setOpen(false);
          }}
          className="bg-white dark:bg-slate-800 rounded-2xl border p-4 grid grid-cols-1 sm:grid-cols-4 gap-3"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nama tugas..."
            className="sm:col-span-2 p-2.5 text-sm border rounded-xl bg-white dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
          <select
            value={prio}
            onChange={(e) => setPrio(e.target.value as any)}
            className="p-2.5 text-sm border rounded-xl bg-white dark:bg-slate-700"
          >
            <option value="low">🟢 Low</option>
            <option value="medium">🟡 Medium</option>
            <option value="high">🔴 High</option>
          </select>
          <input
            type="date"
            value={due}
            onChange={(e) => setDue(e.target.value)}
            className="p-2.5 text-sm border rounded-xl bg-white dark:bg-slate-700"
          />
          <div className="sm:col-span-4 flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setDue('');
              }}
              className="px-4 py-1.5 text-sm text-gray-500 hover:bg-gray-100 rounded-xl"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="px-5 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white text-sm rounded-xl"
            >
              Tambah
            </button>
          </div>
        </form>
      )}
      <DragDropContext onDragEnd={onEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {cols.map((col) => {
            const items = tasks.filter((t) => t.status === col.id);
            return (
              <Droppable key={col.id} droppableId={col.id}>
                {(p: DroppableProvided, sn: DroppableStateSnapshot) => (
                  <div
                    ref={p.innerRef}
                    {...p.droppableProps}
                    className={`flex flex-col min-h-[300px] rounded-2xl border-2 border-t-4 bg-gray-50/50 dark:bg-slate-900/50 ${
                      col.c
                    } ${
                      sn.isDraggingOver
                        ? 'border-indigo-300 bg-indigo-50/50'
                        : 'border-gray-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-2.5 h-2.5 rounded-full ${
                            col.id === 'todo'
                              ? 'bg-sky-500'
                              : col.id === 'in_progress'
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                        />
                        <h3 className="text-sm font-semibold">{col.label}</h3>
                        <span className="text-xs text-gray-400 bg-gray-200 dark:bg-slate-700 px-1.5 py-0.5 rounded-full">
                          {items.length}
                        </span>
                      </div>
                    </div>
                    <div className="flex-1 px-3 pb-3 space-y-2">
                      {items.map((t, i) => (
                        <TaskCard
                          key={t.id}
                          task={t}
                          index={i}
                          onDelete={onDelete}
                        />
                      ))}
                      {p.placeholder}
                      {items.length === 0 && !sn.isDraggingOver && (
                        <div className="flex flex-col items-center justify-center py-8">
                          <MoreHorizontal size={18} className="text-gray-300" />
                          <p className="text-xs text-gray-400 mt-2">Kosong</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </Droppable>
            );
          })}
        </div>
      </DragDropContext>
    </div>
  );
}

// ═══════ CALENDAR ═══════
function CalendarView({ tasks }: { tasks: Task[] }) {
  const [yr, setYr] = useState(new Date().getFullYear());
  const [mo, setMo] = useState(new Date().getMonth());
  const [sel, setSel] = useState<string | null>(null);
  const dim = new Date(yr, mo + 1, 0).getDate();
  const sd = new Date(yr, mo, 1).getDay();
  const grid: (number | null)[][] = [];
  let wk: (number | null)[] = [];
  for (let i = 0; i < sd; i++) wk.push(null);
  for (let d = 1; d <= dim; d++) {
    wk.push(d);
    if (wk.length === 7) {
      grid.push(wk);
      wk = [];
    }
  }
  if (wk.length > 0) {
    while (wk.length < 7) wk.push(null);
    grid.push(wk);
  }
  const byDate = useMemo(() => {
    const m = new Map<string, Task[]>();
    tasks
      .filter((t) => t.due_date)
      .forEach((t) => m.set(t.due_date!, [...(m.get(t.due_date!) || []), t]));
    return m;
  }, [tasks]);
  const fmt = (d: number) =>
    `${yr}-${String(mo + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const mons = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ];
  const dys = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">📅 Kalender</h1>
      <div className="bg-white dark:bg-slate-800 rounded-2xl border shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <div>
            <button
              onClick={() => {
                if (mo === 0) {
                  setYr((y) => y - 1);
                  setMo(11);
                } else setMo((m) => m - 1);
              }}
              className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg"
            >
              <ChevronLeft size={20} />
            </button>
          </div>
          <span className="text-base font-semibold">
            {mons[mo]} {yr}
          </span>
          <button
            onClick={() => {
              if (mo === 11) {
                setYr((y) => y + 1);
                setMo(0);
              } else setMo((m) => m + 1);
            }}
            className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg"
          >
            <ChevronRight size={20} />
          </button>
        </div>
        <div className="grid grid-cols-7 border-b">
          {dys.map((d, i) => (
            <div
              key={d}
              className={`py-2 text-center text-xs font-semibold uppercase ${
                i === 0 || i === 6 ? 'text-red-400' : 'text-gray-400'
              }`}
            >
              {d}
            </div>
          ))}
        </div>
        <div className="divide-y">
          {grid.map((w, wi) => (
            <div key={wi} className="grid grid-cols-7">
              {w.map((d, di) => {
                if (d === null)
                  return (
                    <div
                      key={`e-${wi}-${di}`}
                      className="min-h-[90px] bg-gray-50/50 dark:bg-slate-900/30"
                    />
                  );
                const ds = fmt(d);
                const ts = byDate.get(ds) || [];
                const isSel = sel === ds;
                const isToday =
                  new Date().toDateString() ===
                  new Date(ds + 'T00:00:00').toDateString();
                return (
                  <button
                    key={ds}
                    onClick={() => setSel(isSel ? null : ds)}
                    className={`relative min-h-[90px] p-1.5 text-left border-r border-gray-100 dark:border-slate-700 last:border-r-0 hover:bg-gray-50 dark:hover:bg-slate-700/50 ${
                      isSel
                        ? 'bg-indigo-50 dark:bg-indigo-900/20 ring-2 ring-inset ring-indigo-400'
                        : ''
                    } ${isToday && !isSel ? 'bg-amber-50/50' : ''}`}
                  >
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 text-sm font-medium rounded-full ${
                        isToday
                          ? 'bg-indigo-600 text-white'
                          : di === 0 || di === 6
                          ? 'text-red-400'
                          : 'text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {d}
                    </span>
                    {ts.length > 0 && (
                      <div className="mt-1 space-y-0.5">
                        {ts.slice(0, 2).map((t) => (
                          <div key={t.id} className="flex items-center gap-1">
                            <div
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                t.priority === 'high'
                                  ? 'bg-red-500'
                                  : t.priority === 'medium'
                                  ? 'bg-amber-500'
                                  : 'bg-blue-500'
                              }`}
                            />
                            <span className="text-[10px] truncate">
                              {t.title}
                            </span>
                          </div>
                        ))}
                        {ts.length > 2 && (
                          <span className="text-[10px] text-gray-400 pl-2">
                            +{ts.length - 2}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {sel && (
        <div className="bg-white dark:bg-slate-800 rounded-xl border p-5">
          <p className="text-sm font-medium text-gray-500">
            {new Date(sel + 'T00:00:00').toLocaleDateString('id-ID', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
          {(byDate.get(sel) || []).map((t) => (
            <div key={t.id} className="mt-2 p-3 rounded-xl border">
              <p className="text-sm font-medium">{t.title}</p>
              <div className="flex gap-2 mt-1 text-xs text-gray-400">
                <span>{t.status}</span>
                <span>{t.priority}</span>
              </div>
            </div>
          ))}
          {(byDate.get(sel) || []).length === 0 && (
            <p className="text-sm text-gray-400 text-center py-4">
              Tidak ada tugas
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// ═══════ PROFILE PAGE ═══════
function ProfilePage() {
  const { user, signOut } = useAuth();
  const [counts, setCounts] = useState({ notes: 0, tasks: 0, transactions: 0 });
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportDone, setExportDone] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase.from('notes').select('id', { count: 'exact', head: true }),
      supabase.from('tasks').select('id', { count: 'exact', head: true }),
      supabase
        .from('transactions')
        .select('id', { count: 'exact', head: true }),
    ]).then(([n, t, tx]) => {
      setCounts({
        notes: n.count ?? 0,
        tasks: t.count ?? 0,
        transactions: tx.count ?? 0,
      });
      setLoading(false);
    });
  }, [user]);
  const handleExport = async () => {
    setExporting(true);
    setExportDone(false);
    const [n, t, tx] = await Promise.all([
      supabase.from('notes').select('*'),
      supabase.from('tasks').select('*'),
      supabase.from('transactions').select('*'),
    ]);
    const blob = new Blob(
      [
        JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            user: { id: user?.id, email: user?.email },
            data: { notes: n.data, tasks: t.data, transactions: tx.data },
          },
          null,
          2
        ),
      ],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `omnitask-backup-${
      new Date().toISOString().split('T')[0]
    }.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExporting(false);
    setExportDone(true);
    setTimeout(() => setExportDone(false), 3000);
  };
  if (!user) return null;
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold flex items-center gap-2">
        <User size={24} className="text-indigo-500" /> Profil
      </h1>
      <div className="bg-white dark:bg-slate-800 rounded-2xl border overflow-hidden">
        <div className="h-20 bg-gradient-to-r from-indigo-500 to-purple-600" />
        <div className="px-6 pb-6 -mt-10 flex items-end gap-4">
          <div className="w-20 h-20 rounded-2xl bg-indigo-600 border-4 border-white dark:border-slate-800 flex items-center justify-center text-white text-2xl font-bold">
            {user.email?.[0].toUpperCase()}
          </div>
          <div className="pb-1">
            <h2 className="text-xl font-bold">{user.email}</h2>
            <p className="text-sm text-gray-400">
              Terdaftar sejak{' '}
              {new Date(user.created_at).toLocaleDateString('id-ID', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl border p-5">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <Shield size={16} className="text-indigo-500" /> Identitas
          </h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Mail size={16} className="text-gray-400" />
              <div>
                <p className="text-xs text-gray-400">Email</p>
                <p className="text-sm font-medium">{user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Copy size={16} className="text-gray-400" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-400">User ID</p>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-mono text-gray-500 truncate">
                    {user.id}
                  </p>
                  <button
                    onClick={async () => {
                      await navigator.clipboard.writeText(user.id);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="text-gray-400 hover:text-indigo-500"
                  >
                    {copied ? (
                      <CheckCircle2 size={14} className="text-emerald-500" />
                    ) : (
                      <Copy size={14} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl border p-5">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <Smartphone size={16} className="text-indigo-500" /> Data
          </h3>
          {loading ? (
            <Loader2 size={20} className="animate-spin text-gray-400" />
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {[
                {
                  label: 'Catatan',
                  c: counts.notes,
                  cl: 'text-blue-500',
                  bg: 'bg-blue-50 dark:bg-blue-900/20',
                },
                {
                  label: 'Tugas',
                  c: counts.tasks,
                  cl: 'text-amber-500',
                  bg: 'bg-amber-50 dark:bg-amber-900/20',
                },
                {
                  label: 'Transaksi',
                  c: counts.transactions,
                  cl: 'text-emerald-500',
                  bg: 'bg-emerald-50 dark:bg-emerald-900/20',
                },
              ].map((s) => (
                <div
                  key={s.label}
                  className={`${s.bg} rounded-xl p-3 text-center`}
                >
                  <p className={`text-xl font-bold ${s.cl}`}>{s.c}</p>
                  <p className="text-xs text-gray-500">{s.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="bg-white dark:bg-slate-800 rounded-xl border p-5">
        <h3 className="text-sm font-semibold mb-2">Ekspor Data</h3>
        <p className="text-xs text-gray-400 mb-4">
          Download semua data sebagai JSON
        </p>
        <button
          onClick={handleExport}
          disabled={exporting}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium ${
            exportDone
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white'
          }`}
        >
          {exporting ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Mengekspor...
            </>
          ) : exportDone ? (
            <>
              <CheckCircle2 size={16} /> Berhasil!
            </>
          ) : (
            <>
              <Download size={16} /> Ekspor JSON
            </>
          )}
        </button>
      </div>
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-red-200 p-5">
        <h3 className="text-sm font-semibold text-red-600 mb-2">Zona Bahaya</h3>
        <button
          onClick={signOut}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 border border-red-200"
        >
          <LogOut size={16} /> Keluar
        </button>
      </div>
    </div>
  );
}

// ═══════ CSV EDITOR ═══════
function CsvEditor() {
  const [data, setData] = useState<string[][]>([
    ['Nama', 'Pekerjaan', 'Kota'],
    ['Budi', 'Developer', 'Jakarta'],
    ['Siti', 'Desainer', 'Bandung'],
  ]);
  const [paste, setPaste] = useState('');
  const upload = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = (evt) => {
      const t = evt.target?.result as string;
      const rows = t
        .split('\n')
        .map((r) =>
          r
            .split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/)
            .map((c) => c.replace(/^"|"$/g, '').trim())
        )
        .filter((r) => r.length > 0 && r.some((c) => c));
      if (rows.length > 0) setData(rows);
    };
    r.readAsText(f);
  };
  const pasteHandler = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
    const t = e.clipboardData.getData('text');
    if (!t) return;
    const rows = t
      .split(/\r?\n/)
      .map((r) => r.split('\t'))
      .filter((r) => r.length > 0 && r.some((c) => c));
    if (rows.length > 0) {
      setData(rows);
      setPaste('');
    }
  };
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileSpreadsheet className="text-emerald-600" /> CSV Editor
          </h1>
          <p className="text-sm text-gray-500">Impor/tempel/edit data</p>
        </div>
        <div className="flex gap-2">
          <label className="flex items-center gap-2 bg-white dark:bg-slate-700 border px-4 py-2 rounded-lg cursor-pointer text-sm font-medium hover:bg-gray-50">
            <Upload size={16} /> Impor
            <input
              type="file"
              accept=".csv"
              onChange={upload}
              className="hidden"
            />
          </label>
          <button
            onClick={() => {
              const c = data
                .map((r) =>
                  r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')
                )
                .join('\n');
              const b = new Blob([c], { type: 'text/csv' });
              const u = URL.createObjectURL(b);
              const a = document.createElement('a');
              a.href = u;
              a.download = 'omnitask.csv';
              a.click();
            }}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            <Download size={16} /> Ekspor
          </button>
        </div>
      </div>
      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border">
        <textarea
          value={paste}
          onChange={(e) => setPaste(e.target.value)}
          onPaste={pasteHandler}
          placeholder="Ctrl+V dari Excel..."
          className="w-full p-3 text-sm border rounded-lg bg-gray-50 dark:bg-slate-700 h-12 resize-none"
        />
      </div>
      <div className="flex gap-2">
        <button
          onClick={() =>
            setData([...data, Array(data[0]?.length || 3).fill('')])
          }
          className="flex items-center gap-1 bg-white dark:bg-slate-700 border px-3 py-1.5 rounded-md text-xs font-medium"
        >
          <Plus size={14} /> Baris
        </button>
        <button
          onClick={() => setData(data.map((r) => [...r, '']))}
          className="flex items-center gap-1 bg-white dark:bg-slate-700 border px-3 py-1.5 rounded-md text-xs font-medium"
        >
          <Plus size={14} /> Kolom
        </button>
      </div>
      <div className="bg-white dark:bg-slate-800 rounded-xl border overflow-hidden">
        <div className="overflow-x-auto max-h-[500px]">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-gray-100 dark:bg-slate-700 sticky top-0">
                <th className="p-2 w-12 text-center text-xs text-gray-400">
                  #
                </th>
                {data[0]?.map((_, ci) => (
                  <th key={ci} className="p-2 border-r min-w-[150px]">
                    <div className="flex items-center justify-between group">
                      <span className="text-xs font-semibold">
                        Kolom {ci + 1}
                      </span>
                      {data[0].length > 1 && (
                        <button
                          onClick={() =>
                            setData(
                              data.map((r) => r.filter((_, i) => i !== ci))
                            )
                          }
                          className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, ri) => (
                <tr key={ri} className="border-b hover:bg-gray-50/50">
                  <td className="p-2 bg-gray-50 dark:bg-slate-700 text-center text-xs text-gray-400 border-r">
                    <div className="flex items-center justify-between group">
                      <span>{ri + 1}</span>
                      {data.length > 1 && (
                        <button
                          onClick={() =>
                            setData(data.filter((_, i) => i !== ri))
                          }
                          className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  </td>
                  {row.map((cell, ci) => (
                    <td key={ci} className="p-1 border-r">
                      <input
                        type="text"
                        value={cell}
                        onChange={(e) => {
                          const u = [...data];
                          u[ri][ci] = e.target.value;
                          setData(u);
                        }}
                        className="w-full p-1.5 bg-transparent border-0 focus:bg-white focus:ring-2 focus:ring-blue-500 rounded focus:outline-none"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
// ═══════ APP CONTENT (MAIN) ═══════
function AppContent() {
  const { user, loading: authLoading, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const {
    notes,
    loading: nLoading,
    addNote,
    togglePinNote,
    deleteNote,
  } = useSupabaseNotes();
  const {
    tasks,
    loading: tLoading,
    addTask,
    updateTaskStatus,
    deleteTask,
  } = useSupabaseTasks();
  const {
    transactions,
    loading: txLoading,
    totalIncome,
    totalExpense,
    balance,
    addTransaction,
    deleteTransaction,
  } = useSupabaseTransactions();
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [txType, setTxType] = useState<'income' | 'expense'>('expense');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState('');
  const [txDesc, setTxDesc] = useState('');

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  if (authLoading || nLoading || tLoading || txLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
        <div className="animate-spin w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }
  if (!user) return <AuthForm />;

  const navItems = [
    { id: 'dashboard' as ActiveTab, label: 'Dasbor', icon: LayoutDashboard },
    { id: 'notes' as ActiveTab, label: 'Catatan', icon: FileText },
    { id: 'tasks' as ActiveTab, label: 'Kanban', icon: CheckSquare },
    { id: 'calendar' as ActiveTab, label: 'Kalender', icon: CalendarDays },
    { id: 'finance' as ActiveTab, label: 'Keuangan', icon: Wallet },
    { id: 'csv' as ActiveTab, label: 'CSV Editor', icon: FileSpreadsheet },
    { id: 'profile' as ActiveTab, label: 'Profil', icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-slate-900 text-gray-800 dark:text-gray-100 transition-colors">
      {/* SIDEBAR */}
      <aside
        className={`bg-slate-900 text-white w-64 fixed inset-y-0 left-0 z-50 transform transition-transform ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:relative md:translate-x-0 flex flex-col`}
      >
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg text-lg font-black">
              O
            </div>
            <span className="text-xl font-bold">OmniTask</span>
          </div>
          <button
            className="md:hidden text-slate-400 hover:text-white"
            onClick={() => setIsSidebarOpen(false)}
          >
            <Menu size={20} />
          </button>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (window.innerWidth < 768) setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === item.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={18} /> {item.label}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-xs font-bold">
              {user.email?.[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user.email}</p>
            </div>
          </div>
          <button
            onClick={signOut}
            className="w-full text-xs text-slate-500 hover:text-slate-300 text-left"
          >
            Keluar
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white dark:bg-slate-800 border-b h-16 flex items-center px-6 sticky top-0 z-40 justify-between shadow-sm">
          <button
            className="text-gray-500 md:hidden"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
          <div className="flex items-center gap-3 ml-auto">
            <button
              onClick={() => setIsSearchOpen(true)}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 text-sm text-gray-400 bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 rounded-lg border"
            >
              <Search size={16} /> Cari...{' '}
              <kbd className="ml-2 text-[10px] bg-gray-200 dark:bg-slate-600 px-1.5 py-0.5 rounded">
                ⌘K
              </kbd>
            </button>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          {/* DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <h1 className="text-2xl font-bold">Selamat Datang! 👋</h1>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-800 rounded-xl border p-5 shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Saldo</p>
                  <p
                    className={`text-2xl font-bold mt-1 ${
                      balance >= 0 ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    Rp {balance.toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl border p-5 shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Tugas Aktif</p>
                  <p className="text-2xl font-bold mt-1">
                    {tasks.filter((t) => t.status !== 'done').length}{' '}
                    <span className="text-sm font-normal text-gray-400">
                      item
                    </span>
                  </p>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl border p-5 shadow-sm">
                  <p className="text-xs text-gray-500 uppercase">Catatan</p>
                  <p className="text-2xl font-bold mt-1">
                    {notes.length}{' '}
                    <span className="text-sm font-normal text-gray-400">
                      berkas
                    </span>
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <DueDateReminder
                  tasks={tasks}
                  onTaskClick={() => setActiveTab('tasks')}
                />
                <ExpenseChart transactions={transactions} />
              </div>
            </div>
          )}

          {/* NOTES */}
          {activeTab === 'notes' && (
            <div className="space-y-6">
              <h1 className="text-2xl font-bold">📝 Catatan</h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newNoteTitle.trim()) return;
                  await addNote(newNoteTitle, newNoteContent);
                  setNewNoteTitle('');
                  setNewNoteContent('');
                }}
                className="bg-white dark:bg-slate-800 rounded-xl border p-5 space-y-3"
              >
                <input
                  type="text"
                  placeholder="Judul..."
                  value={newNoteTitle}
                  onChange={(e) => setNewNoteTitle(e.target.value)}
                  className="w-full p-2.5 text-sm border rounded-lg bg-white dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
                <textarea
                  placeholder="Isi..."
                  value={newNoteContent}
                  onChange={(e) => setNewNoteContent(e.target.value)}
                  rows={4}
                  className="w-full p-2.5 text-sm border rounded-lg bg-white dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
                />
                <button
                  type="submit"
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 flex items-center gap-2"
                >
                  <Plus size={16} /> Simpan
                </button>
              </form>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {notes.map((note) => (
                  <div
                    key={note.id}
                    className={`bg-white dark:bg-slate-800 rounded-xl border p-4 shadow-sm ${
                      note.is_pinned ? 'border-indigo-300' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <h3 className="font-semibold flex items-center gap-2">
                        {note.is_pinned && (
                          <Pin size={14} className="text-indigo-500" />
                        )}
                        {note.title}
                      </h3>
                      <div className="flex gap-1">
                        <button
                          onClick={() => togglePinNote(note.id, note.is_pinned)}
                          className={`p-1.5 rounded hover:bg-gray-100 ${
                            note.is_pinned ? 'text-indigo-600' : 'text-gray-300'
                          }`}
                        >
                          <Pin size={14} />
                        </button>
                        <button
                          onClick={() => deleteNote(note.id)}
                          className="p-1.5 rounded hover:bg-gray-100 text-gray-300 hover:text-red-500"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">{note.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TASKS */}
          {activeTab === 'tasks' && (
            <KanbanBoard
              tasks={tasks}
              onUpdateStatus={updateTaskStatus}
              onDelete={deleteTask}
              onAdd={addTask}
            />
          )}

          {/* CALENDAR */}
          {activeTab === 'calendar' && <CalendarView tasks={tasks} />}

          {/* FINANCE */}
          {activeTab === 'finance' && (
            <div className="space-y-6">
              <h1 className="text-2xl font-bold">💰 Keuangan</h1>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-800 rounded-xl border p-5">
                  <p className="text-xs text-gray-500 uppercase">Pemasukan</p>
                  <p className="text-xl font-bold text-emerald-600 mt-1">
                    Rp {totalIncome.toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl border p-5">
                  <p className="text-xs text-gray-500 uppercase">Pengeluaran</p>
                  <p className="text-xl font-bold text-red-600 mt-1">
                    Rp {totalExpense.toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl border p-5">
                  <p className="text-xs text-gray-500 uppercase">Saldo</p>
                  <p
                    className={`text-xl font-bold mt-1 ${
                      balance >= 0 ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    Rp {balance.toLocaleString('id-ID')}
                  </p>
                </div>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!txAmount || !txCategory) return;
                  await addTransaction(
                    txType,
                    parseFloat(txAmount),
                    txCategory,
                    txDesc
                  );
                  setTxAmount('');
                  setTxCategory('');
                  setTxDesc('');
                }}
                className="bg-white dark:bg-slate-800 rounded-xl border p-5 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <select
                  value={txType}
                  onChange={(e) => setTxType(e.target.value as any)}
                  className="p-2.5 text-sm border rounded-lg bg-white dark:bg-slate-700"
                >
                  <option value="expense">Pengeluaran</option>
                  <option value="income">Pemasukan</option>
                </select>
                <input
                  type="number"
                  placeholder="Jumlah"
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  className="p-2.5 text-sm border rounded-lg bg-white dark:bg-slate-700"
                />
                <input
                  type="text"
                  placeholder="Kategori"
                  value={txCategory}
                  onChange={(e) => setTxCategory(e.target.value)}
                  className="p-2.5 text-sm border rounded-lg bg-white dark:bg-slate-700"
                />
                <button
                  type="submit"
                  className="bg-indigo-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700"
                >
                  Tambah
                </button>
              </form>
              <div className="bg-white dark:bg-slate-800 rounded-xl border divide-y">
                {transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-4"
                  >
                    <div>
                      <p className="text-sm font-medium">{tx.category}</p>
                      <p className="text-xs text-gray-400">{tx.description}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-sm font-semibold ${
                          tx.type === 'income'
                            ? 'text-emerald-600'
                            : 'text-red-600'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}Rp{' '}
                        {Number(tx.amount).toLocaleString('id-ID')}
                      </span>
                      <button
                        onClick={() => deleteTransaction(tx.id)}
                        className="text-gray-300 hover:text-red-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CSV */}
          {activeTab === 'csv' && <CsvEditor />}

          {/* PROFILE */}
          {activeTab === 'profile' && <ProfilePage />}
        </main>
      </div>

      {/* SEARCH */}
      <GlobalSearch
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onNavigate={(t) => setActiveTab(t)}
        notes={notes}
        tasks={tasks}
        transactions={transactions}
      />
    </div>
  );
}

// ═══════ ROOT EXPORT ═══════
export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
