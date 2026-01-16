
import React, { useState, useEffect, useMemo } from 'react';
import { HashRouter, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  Settings, 
  LogOut, 
  Plus, 
  Search, 
  Play, 
  Download, 
  Upload,
  BrainCircuit,
  TrendingUp,
  Award
} from 'lucide-react';
import { StorageService } from './services/storage';
import { User, Dictionary, Word } from './types';

// Pages
import Dashboard from './pages/Dashboard';
import DictionaryList from './pages/DictionaryList';
import DictionaryView from './pages/DictionaryView';
import QuizSetup from './pages/QuizSetup';
import QuizPlay from './pages/QuizPlay';
import ImportExport from './pages/ImportExport';
import Login from './pages/Login';

const Layout: React.FC<{ children: React.ReactNode; user: User | null; onLogout: () => void }> = ({ children, user, onLogout }) => {
  if (!user) return <>{children}</>;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-2 text-indigo-600 mb-8">
            <BrainCircuit size={32} />
            <span className="text-xl font-bold tracking-tight">VocabMaster</span>
          </div>
          
          <nav className="space-y-1">
            <NavLink to="/" icon={<LayoutDashboard size={20} />} label="Tableau de bord" />
            <NavLink to="/dictionaries" icon={<BookOpen size={20} />} label="Mes Dictionnaires" />
            <NavLink to="/quiz" icon={<Play size={20} />} label="Lancer un Quiz" />
            <NavLink to="/import" icon={<Upload size={20} />} label="Importer / Exporter" />
          </nav>
        </div>
        
        <div className="mt-auto p-6 border-t border-slate-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
              {user.name[0]}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="flex items-center gap-2 text-slate-600 hover:text-red-600 transition-colors text-sm font-medium w-full px-2 py-2"
          >
            <LogOut size={18} />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 md:hidden">
          <div className="flex items-center gap-2 text-indigo-600">
            <BrainCircuit size={24} />
            <span className="font-bold">VocabMaster</span>
          </div>
          <button onClick={onLogout} className="text-slate-600"><LogOut size={20}/></button>
        </header>
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

const NavLink: React.FC<{ to: string; icon: React.ReactNode; label: string }> = ({ to, icon, label }) => (
  <Link 
    to={to} 
    className="flex items-center gap-3 px-3 py-2.5 text-slate-600 hover:bg-slate-50 hover:text-indigo-600 rounded-lg transition-all font-medium"
  >
    {icon}
    <span>{label}</span>
  </Link>
);

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(StorageService.getUser());
  const [dictionaries, setDictionaries] = useState<Dictionary[]>(user ? StorageService.getDictionaries(user.id) : []);
  const [words, setWords] = useState<Word[]>(user ? StorageService.getWords(user.id) : []);

  useEffect(() => {
    if (user) {
      setDictionaries(StorageService.getDictionaries(user.id));
      setWords(StorageService.getWords(user.id));
    }
  }, [user]);

  const handleLogin = (u: User) => {
    StorageService.setUser(u);
    setUser(u);
  };

  const handleLogout = () => {
    StorageService.setUser(null);
    setUser(null);
  };

  const refreshData = () => {
    if (user) {
      setDictionaries(StorageService.getDictionaries(user.id));
      setWords(StorageService.getWords(user.id));
    }
  };

  return (
    <HashRouter>
      <Layout user={user} onLogout={handleLogout}>
        <Routes>
          <Route path="/login" element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/" />} />
          <Route path="/" element={user ? <Dashboard words={words} dictionaries={dictionaries} /> : <Navigate to="/login" />} />
          <Route path="/dictionaries" element={user ? <DictionaryList user={user} dictionaries={dictionaries} onUpdate={refreshData} /> : <Navigate to="/login" />} />
          <Route path="/dictionary/:id" element={user ? <DictionaryView words={words} dictionaries={dictionaries} onUpdate={refreshData} /> : <Navigate to="/login" />} />
          <Route path="/quiz" element={user ? <QuizSetup dictionaries={dictionaries} words={words} /> : <Navigate to="/login" />} />
          <Route path="/quiz/play" element={user ? <QuizPlay user={user} words={words} onUpdate={refreshData} /> : <Navigate to="/login" />} />
          <Route path="/import" element={user ? <ImportExport user={user} dictionaries={dictionaries} onUpdate={refreshData} /> : <Navigate to="/login" />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;
